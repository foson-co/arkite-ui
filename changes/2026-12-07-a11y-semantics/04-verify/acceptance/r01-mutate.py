#!/usr/bin/env python3
"""Verify round 01: targeted mutations of the a11y-semantics product code.

Each mutation edits one file in place, runs the verifier's specs (copied to
src/__verify_r01__/) in the given vitest project, records whether at least one
test failed ("killed"), and restores the file from HEAD. Run from anywhere:

    python3 r01-mutate.py [ID ...]      # default: all
Writes ../evidence-r01/r01-mutations.json.
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[3]
DEST = REPO / "src" / "__verify_r01__"

AL = "src/components/admin-layout/AdminLayout.tsx"
FA = "src/utils/field-a11y.ts"
FU = "src/components/file-upload/FileUpload.tsx"
FORM = "src/components/form/Form.tsx"
PARTS = "src/components/sidebar/sidebar-item-parts.tsx"
DRP = "src/components/date-picker/DateRangePicker.tsx"
INPUT = "src/components/input/Input.tsx"
CB = "src/components/checkbox/Checkbox.tsx"

MUTATIONS = [
    # (id, description, file, old, new, project, spec filter)
    ("M1", "withAriaCurrent: drop the 'consumer already set' skip", AL,
     "  if (element.props['aria-current'] !== undefined) return element\n", "", "unit", "r01-admin-layout"),
    ("M2", "mergeDescribedBy returns only the last part (error id)", FA,
     "  const tokens: string[] = []\n  for (const part of parts) {",
     "  const tokens: string[] = []\n  for (const part of parts.slice(-1)) {", "unit", "r01-fields"),
    ("M3", "drop zone: remove the peer (script focus) frame", FU,
     "            focusRingPeerFocus,\n", "", "style-browser", "r01-focus"),
    ("M4", "FileUpload hidden input: remove tabIndex={-1}", FU,
     '          className="peer sr-only"\n          tabIndex={-1}\n', '          className="peer sr-only"\n',
     "unit", "r01-"),
    ("M5", "classic renderLink: wrap SidebarItem again (0.24.0 shape)", AL,
     "                        <SidebarRenderedLink\n                          item={item}\n                          href={resolvePath(item.path)}\n                          active={active}\n                          renderLink={renderLink}\n                        />",
     "                        {renderLink({ href: resolvePath(item.path), active, className: 'block', children: (<SidebarItem icon={item.icon} active={active}><NavItemContent item={item} /></SidebarItem>) })}",
     "unit", "r01-"),
    ("M6", "withAriaCurrent: clone Fragments too", AL,
     " || element.type === Fragment) {", " || false) {", "unit", "r01-admin-layout"),
    ("M7", "invalidAttr: false instead of absent when no error", FA,
     "  return error ? true : undefined", "  return error ? true : false", "unit", "r01-fields"),
    ("M8", "disabled items go to renderLink again", AL,
     "                    if (item.disabled) {", "                    if (item.disabled && false) {",
     "unit", "r01-"),
    ("M9", "FormControl injects aria-invalid without an error message", FORM,
     "            if (!hasError) return cloneElement(child, { id })\n", "", "unit", "r01-fields"),
    ("M10", "collapsed item text removed instead of sr-only", PARTS,
     '        <span className="sr-only">{children}</span>', "        null", "unit", "r01-admin-layout"),
    ("M11", "disabled drop zone stays tabbable", FU,
     "          tabIndex={disabled ? -1 : 0}", "          tabIndex={0}", "unit", "r01-"),
    ("M12", "DateRangePicker end input loses aria-describedby", DRP,
     "              aria-label={labelPlacement === 'top' ? undefined : resolvedEndLabel}\n              aria-invalid={ariaInvalid}\n              aria-describedby={ariaDescribedBy}\n",
     "              aria-label={labelPlacement === 'top' ? undefined : resolvedEndLabel}\n              aria-invalid={ariaInvalid}\n",
     "unit", "r01-fields"),
    ("M13", "Input error <p> gains a class (AC-35)", INPUT,
     '<p id={errorId} className="text-destructive mt-1.5 text-xs">',
     '<p id={errorId} className="text-destructive mt-1.5 text-xs font-medium">', "unit", "r01-ac35"),
    ("M14", "FormControl ignores the child's own aria-invalid", FORM,
     "'aria-invalid': child.props['aria-invalid'] ?? true,", "'aria-invalid': true,", "unit", "r01-fields"),
    ("M15", "drop zone: remove the keyboard focusRing", FU,
     "            focusRing,\n            focusRingPeerFocus,\n", "            focusRingPeerFocus,\n",
     "style-browser", "r01-focus"),
    ("M16", "Checkbox: consumer aria-describedby replaced, not merged", CB,
     "aria-describedby={mergeDescribedBy(ariaDescribedBy, errorMessage && errorId)}",
     "aria-describedby={errorMessage ? errorId : ariaDescribedBy}", "unit", "r01-fields"),
    ("M17", "withAriaCurrent only in classic (rail unwrapped)", AL,
     "                      {withAriaCurrent(\n                        renderLink({\n                          href: resolvePath(group.path),\n                          active,\n                          className: itemClassName,\n                          children: itemContent,\n                        }),\n                        active\n                      )}",
     "                      {renderLink({\n                          href: resolvePath(group.path),\n                          active,\n                          className: itemClassName,\n                          children: itemContent,\n                        })}",
     "unit", "r01-admin-layout"),
]


def run_specs(project, spec):
    if DEST.exists():
        shutil.rmtree(DEST)
    DEST.mkdir(parents=True)
    for f in HERE.glob("r01-*.tsx"):
        if f.name.startswith("r01-fix1-"):
            continue  # FIX-1 reproduction fails on its own; would mask survivors
        shutil.copy(f, DEST)
    shutil.copy(HERE / "r01-baseline.json", DEST)
    try:
        proc = subprocess.run(
            ["pnpm", "exec", "vitest", "run", "--project", project, f"src/__verify_r01__/{spec}"],
            cwd=REPO, capture_output=True, text=True,
        )
    finally:
        shutil.rmtree(DEST, ignore_errors=True)
    out = proc.stdout + proc.stderr
    failed = [l.strip() for l in out.splitlines() if l.strip().startswith("FAIL ")]
    summary = [l.strip() for l in out.splitlines() if l.strip().startswith("Tests ")]
    return proc.returncode, failed, summary


def main():
    wanted = set(sys.argv[1:])
    results = []
    for mid, desc, path, old, new, project, spec in MUTATIONS:
        if wanted and mid not in wanted:
            continue
        target = REPO / path
        src = target.read_text()
        if src.count(old) != 1:
            results.append({"id": mid, "desc": desc, "error": f"anchor found {src.count(old)}x"})
            print(mid, "ANCHOR NOT UNIQUE", src.count(old))
            continue
        target.write_text(src.replace(old, new))
        try:
            code, failed, summary = run_specs(project, spec)
        finally:
            subprocess.run(["git", "checkout", "HEAD", "--", path], cwd=REPO, check=True)
        killed = code != 0
        results.append({
            "id": mid, "desc": desc, "file": path, "project": project,
            "killed": killed, "summary": summary, "failing": failed[:6],
        })
        print(mid, "KILLED" if killed else "SURVIVED", summary, failed[:3], flush=True)
    (HERE.parent / "evidence-r01" / "r01-mutations.json").write_text(json.dumps(results, indent=1, ensure_ascii=False))
    diff = subprocess.run(["git", "diff", "--stat", "--", "src"], cwd=REPO, capture_output=True, text=True)
    print("git diff -- src:", diff.stdout.strip() or "(empty)")


if __name__ == "__main__":
    main()
