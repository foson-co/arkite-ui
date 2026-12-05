#!/usr/bin/env python3
"""Round-02 directed mutations (independent verifier).

Re-checks F-1 (error fields: border must stay destructive on focus) on every
field that carries `focus-visible:border-destructive`, and reverts each
round-02 fix (O-2 focus.ts, O-2 scanner, O-3 Navbar padding) one at a time.

Each mutation edits the working tree, runs the resident suites the way CI
does, records failing test files, and restores with `git checkout --`.
Run from the repo root:

    python3 -I changes/2026-12-04-interaction-signals/04-verify/acceptance/r02-mutate.py <out.json> [ids...]
"""
import json
import re
import subprocess
import sys
import time

DEST = "border-destructive focus-visible:border-destructive"

def f1(path, before=DEST, after="border-destructive"):
    return [(path, before, after)]

M = [
    # F-1: error border turns primary on focus again
    ("M17", "Input error border -> primary on focus", f1("src/components/input/Input.tsx"), "browser"),
    ("M17t", "Textarea error border -> primary on focus", f1("src/components/textarea/Textarea.tsx"), "browser"),
    ("M17s", "Select error border -> primary on focus", f1("src/components/select/Select.tsx"), "browser"),
    ("M17n", "NumberInput error border -> primary on focus", f1("src/components/number-input/NumberInput.tsx"), "browser"),
    ("M17ss", "SheetSelect error border -> primary on focus", f1("src/components/sheet-select/SheetSelect.tsx"), "browser"),
    ("M17p", "PinInput error border -> primary on focus", f1("src/components/pin-input/PinInput.tsx", "error && 'border-destructive focus-visible:border-destructive'", "error && 'border-destructive'"), "browser"),
    ("M17d", "DatePicker error border -> primary on focus", f1("src/components/date-picker/DatePicker.tsx", "error && 'border-destructive focus-visible:border-destructive'", "error && 'border-destructive'"), "browser"),
    ("M17r", "DateRangePicker (all three) error border -> primary on focus", None, "browser"),  # all occurrences
    # O-2
    ("R1", "focus.ts: focusRingWithinTight back to has-[:focus-visible]", [
        ("src/utils/focus.ts",
         "'outline-ring has-[input:focus-visible]:outline-ring has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-0'",
         "'outline-ring has-[:focus-visible]:outline-ring has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-0'")], "both"),
    ("R1b", "focus.ts: tight wrapper never frames (has-[textarea:focus-visible])", [
        ("src/utils/focus.ts",
         "'outline-ring has-[input:focus-visible]:outline-ring has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-0'",
         "'outline-ring has-[textarea:focus-visible]:outline-ring has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-offset-0'")], "both"),
    ("R2", "scanner: drop the has-[x:focus] variant rule", [
        ("src/theme/__fixtures__/focus-source-scan.ts",
         "  FOCUS_VARIANTS.has(variant) || /^has-\\[[^\\]]*:focus(-visible)?\\]$/.test(variant)",
         "  FOCUS_VARIANTS.has(variant)")], "unit"),
    ("R3", "Navbar: span padding/negative margin removed", [
        ("src/components/navbar/Navbar.tsx",
         "<span className={cn('-mx-1 -my-0.5 px-1 py-0.5', focusRingInGroupTight)}>{children}</span>",
         "<span className={focusRingInGroupTight}>{children}</span>")], "both"),
    ("R3b", "Navbar: padding kept, negative margin removed (link grows)", [
        ("src/components/navbar/Navbar.tsx",
         "cn('-mx-1 -my-0.5 px-1 py-0.5', focusRingInGroupTight)",
         "cn('px-1 py-0.5', focusRingInGroupTight)")], "both"),
    ("R3c", "Navbar: padding halved (px-0.5 py-0, frame 2px off text horizontally only)", [
        ("src/components/navbar/Navbar.tsx",
         "cn('-mx-1 -my-0.5 px-1 py-0.5', focusRingInGroupTight)",
         "cn('-mx-0.5 px-0.5', focusRingInGroupTight)")], "both"),
]

def run(cmd):
    # pipefail: the exit code is vitest's, not tail's.
    p = subprocess.run(["bash", "-o", "pipefail", "-c", cmd], capture_output=True, text=True)
    return p.returncode, p.stdout + p.stderr

def failed(out):
    files = sorted(set(re.findall(r"(?:FAIL|❯|×)\s+\|?[\w-]*\|?\s*(src/\S+\.test\.tsx?)", out)))
    m = re.search(r"Tests\s+(.*)", out)
    return files, (m.group(1).strip() if m else "")

def main():
    out_path = sys.argv[1]
    only = set(sys.argv[2:])
    results = []
    for mid, desc, edits, suites in M:
        if only and mid not in only:
            continue
        touched = set()
        if mid == "M17r":
            p = "src/components/date-picker/DateRangePicker.tsx"
            s = open(p).read()
            n = s.count("error && 'border-destructive focus-visible:border-destructive'")
            open(p, "w").write(s.replace("error && 'border-destructive focus-visible:border-destructive'", "error && 'border-destructive'"))
            touched.add(p)
            applied = n == 3
        else:
            applied = True
            for path, a, b in edits:
                s = open(path).read()
                if a not in s:
                    applied = False
                    break
                open(path, "w").write(s.replace(a, b, 1))
                touched.add(path)
        rec = {"id": mid, "desc": desc, "applied": applied}
        try:
            if applied:
                t0 = time.time()
                if suites in ("unit", "both"):
                    c, o = run("pnpm -s vitest run --project unit 2>&1 | tail -80")
                    rec["unit"] = {"exit": c, "failed": failed(o)[0], "tests": failed(o)[1]}
                if suites in ("browser", "both"):
                    c, o = run("pnpm -s vitest run --project keyboard-browser --project style-browser 2>&1 | tail -120")
                    rec["browser"] = {"exit": c, "failed": failed(o)[0], "tests": failed(o)[1]}
                    rec["browser_fail_lines"] = [l.strip() for l in o.splitlines() if "×" in l][:20]
                rec["secs"] = round(time.time() - t0)
                rec["caught"] = any(
                    rec.get(k, {}).get("exit", 0) != 0 or rec.get(k, {}).get("failed")
                    for k in ("unit", "browser"))
        finally:
            if touched:
                subprocess.run(["git", "checkout", "--", *touched])
        print(json.dumps(rec, ensure_ascii=False), flush=True)
        results.append(rec)
    st = subprocess.run(["git", "status", "--porcelain", "--", "src"], capture_output=True, text=True).stdout
    json.dump({"results": results, "src_clean_after": st == ""}, open(out_path, "w"), ensure_ascii=False, indent=1)

main()
