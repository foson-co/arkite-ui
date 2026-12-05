#!/usr/bin/env python3
"""Directed mutations (round-01 verifier). Each mutation edits product or test
sources in the working tree, runs the repo's resident suites (unit +
keyboard-browser + style-browser), records which test files failed, and
restores the touched files with `git checkout --`. Run from the repo root:

    python3 -I changes/2026-12-04-interaction-signals/04-verify/acceptance/mutate.py <out.json> [ids...]
"""
import json
import re
import subprocess
import sys
import time

M = [
    ("M01", "Button back to ring-ring/40", [
        ("src/components/button/Button.tsx", "          focusRing,\n", "          'focus-visible:ring-ring/40 focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:outline-none',\n")]),
    ("M01b", "Card back to ring-ring/40 (component without its own spec?)", [
        ("src/components/card/Card.tsx", "isInteractive && focusRing,", "isInteractive && 'focus-visible:ring-ring/40 focus-visible:ring-1 focus-visible:outline-none',")]),
    ("M02", "new outline-none without focus recipe (Breadcrumb link)", [
        ("src/components/breadcrumb/Breadcrumb.tsx", 'className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 transition-colors"', 'className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none"')]),
    ("M03", "Button transition back to transition-all", [
        ("src/components/button/Button.tsx", "'font-medium transition duration-200',", "'font-medium transition-all duration-200',")]),
    ("M03b", "TabsTrigger transition back to transition-all", [
        ("src/components/tabs/Tabs.tsx", "'inline-flex items-center gap-2 font-medium transition',", "'inline-flex items-center gap-2 font-medium transition-all',")]),
    ("M04", "probe condition: drop the second style()", [
        ("src/styles/index.css", " and style(--arkite-primary-hover-probe: color-mix(in oklab, var(--color-primary) 88%, black))", "")]),
    ("M05a", "hover override selector body > * -> :root (inside @container)", [
        ("src/styles/index.css", "    body > * {\n      --color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, white);", "    :root {\n      --color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, white);")]),
    ("M05b", "hover override unconditional on :root (naive)", [
        ("src/styles/index.css", "  :root,\n  :host {\n    --arkite-primary-hover-probe: var(--color-primary-hover);\n  }\n", "  :root,\n  :host {\n    --arkite-primary-hover-probe: var(--color-primary-hover);\n  }\n  :root { --color-primary-hover: color-mix(in oklab, var(--color-primary) 88%, white); }\n")]),
    ("M06", "Sidebar/rail marker 1px", [
        ("src/utils/current-marker.ts", "before:inset-y-1.5 before:start-0 before:border-s-2 before:border-primary", "before:inset-y-1.5 before:start-0 before:border-s before:border-primary")]),
    ("M07", "Navbar marker not flush with the bottom edge", [
        ("src/utils/current-marker.ts", "before:inset-x-0 before:bottom-0 before:border-b-2", "before:inset-x-0 before:bottom-1 before:border-b-2"),
        ("src/utils/current-marker.ts", "before:inset-x-0 before:-bottom-px before:border-b-2", "before:inset-x-0 before:bottom-1 before:border-b-2")]),
    ("M07b", "Navbar bordered: bar rests on the border (no -1px)", [
        ("src/utils/current-marker.ts", "before:inset-x-0 before:-bottom-px before:border-b-2", "before:inset-x-0 before:bottom-0 before:border-b-2")]),
    ("M08", "Tree marker back to primary", [
        ("src/utils/current-marker.ts", "before:border-s-2 before:border-accent-foreground", "before:border-s-2 before:border-primary")]),
    ("M09", "CopyButton link box reverted (h-auto p-0 before size)", [
        ("src/components/copy-button/CopyButton.tsx", "  link: linkText,", "  link: linkText + ' h-auto p-0 rounded-none',"),
        ("src/components/copy-button/CopyButton.tsx", "          variant === 'link' && 'h-auto rounded-none p-0',\n", "")]),
    ("M10", "Navbar span removed", [
        ("src/components/navbar/Navbar.tsx", "const content = <span className={focusRingInGroupTight}>{children}</span>", "const content = children")]),
    ("M11a", "SidebarItem aria-current removed", [
        ("src/components/sidebar/Sidebar.tsx", "const ariaCurrent = active ? 'page' : undefined", "const ariaCurrent = undefined")]),
    ("M11b", "NavbarLink aria-current removed", [
        ("src/components/navbar/Navbar.tsx", "aria-current={active ? 'page' : undefined}", "")]),
    ("M11c", "DatePicker today aria-current removed", [
        ("src/components/date-picker/DatePicker.tsx", "aria-current={isToday ? 'date' : undefined}", "")]),
    ("M12", "focus-source exception count +1 (DropdownMenu 4 -> 5)", [
        ("src/theme/focus-source.test.ts", "  'dropdown-menu/DropdownMenu.tsx': {\n    count: 4,", "  'dropdown-menu/DropdownMenu.tsx': {\n    count: 5,")]),
    ("M12b", "exception +1 in table AND a fifth outline-none in DropdownMenu", [
        ("src/theme/focus-source.test.ts", "  'dropdown-menu/DropdownMenu.tsx': {\n    count: 4,", "  'dropdown-menu/DropdownMenu.tsx': {\n    count: 5,"),
        ("src/theme/focus-source.test.ts", "expect(total(NO_OUTLINE_BY_DESIGN)).toBe(9)", "expect(total(NO_OUTLINE_BY_DESIGN)).toBe(10)")]),
    ("M13", "interaction-baseline.json: change one value", None),  # handled specially
    ("M14", "Button focus-visible -> focus (mouse click shows frame)", [
        ("src/utils/focus.ts", "export const focusRing =\n  'outline-ring focus-visible:outline-ring focus-visible:outline-2 focus-visible:outline-offset-2'", "export const focusRing =\n  'outline-ring focus:outline-ring focus:outline-2 focus:outline-offset-2'")]),
    ("M15", "DatePicker today: border removed, bg-muted back", [
        ("src/components/date-picker/DatePicker.tsx", "isToday && !isSelected && 'border-primary text-primary border font-medium'", "isToday && !isSelected && 'bg-muted'")]),
    ("M16", "Alert close: opacity on focus removed", [
        ("src/components/alert/Alert.tsx", " focus-visible:opacity-100'", "'")]),
    ("M17", "error field border turns primary on focus again (Input)", [
        ("src/components/input/Input.tsx", "error ? 'border-destructive focus-visible:border-destructive' : 'border-input'", "error ? 'border-destructive' : 'border-input'")]),
    ("M18", "focusRing offset 2 -> 1 (outset geometry)", [
        ("src/utils/focus.ts", "focus-visible:outline-2 focus-visible:outline-offset-2'\n\n/** The element draws its own frame on its edge. */", "focus-visible:outline-2 focus-visible:outline-offset-1'\n\n/** The element draws its own frame on its edge. */")]),
    ("M19", "focus outline color ring -> primary (violet-identical, soot ink)", [
        ("src/utils/focus.ts", "export const focusRing =\n  'outline-ring focus-visible:outline-ring", "export const focusRing =\n  'outline-primary focus-visible:outline-primary")]),
    ("M20", "SearchInput clear button loses focus recipe", [
        ("src/components/search-input/SearchInput.tsx", "className={cn('text-muted-foreground hover:text-foreground', focusRingTight)}", "className=\"text-muted-foreground hover:text-foreground focus:outline-none\"")]),
]


def run(cmd):
    p = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    return p.returncode, p.stdout + p.stderr


def failed_files(out):
    files = set(re.findall(r"(?:FAIL|×|✗)\s+(?:\|[\w-]+\|\s+)?(src/[\w/.-]+\.tsx?)", out))
    return sorted(files)


def main():
    outpath = sys.argv[1]
    only = set(sys.argv[2:])
    results = []
    for mid, desc, edits in M:
        if only and mid not in only:
            continue
        touched = set()
        try:
            if mid == "M13":
                f = "src/theme/__fixtures__/interaction-baseline.json"
                s = open(f).read()
                m = re.search(r'"(rgb\((\d+), (\d+), (\d+)\))"', s)
                assert m, "no rgb value"
                new = f'"rgb({(int(m.group(2)) + 7) % 256}, {m.group(3)}, {m.group(4)})"'
                s = s[: m.start()] + new + s[m.end():]
                open(f, "w").write(s)
                touched.add(f)
                desc += f" ({m.group(1)} -> {new})"
            else:
                for f, old, new in edits:
                    s = open(f).read()
                    if old not in s:
                        raise RuntimeError(f"{mid}: pattern not found in {f}: {old[:60]!r}")
                    s = s.replace(old, new, 1)
                    open(f, "w").write(s)
                    touched.add(f)
            t0 = time.time()
            c1, o1 = run("pnpm -s vitest run --project unit --reporter=dot 2>&1 | tail -60")
            c2, o2 = run("pnpm -s vitest run --project keyboard-browser --project style-browser --reporter=dot 2>&1 | tail -80")
            u = re.search(r"Tests\s+(.*)", o1)
            b = re.search(r"Tests\s+(.*)", o2)
            r = {
                "id": mid,
                "desc": desc,
                "unit": u.group(1).strip() if u else o1[-300:],
                "browser": b.group(1).strip() if b else o2[-300:],
                "failed_files": failed_files(o1 + o2),
                "caught": ("failed" in (u.group(1) if u else "failed")) or ("failed" in (b.group(1) if b else "failed")),
                "secs": round(time.time() - t0),
            }
        except Exception as e:  # noqa: BLE001
            r = {"id": mid, "desc": desc, "error": str(e)}
        finally:
            if touched:
                subprocess.run(["git", "checkout", "--"] + sorted(touched), check=True)
        results.append(r)
        print(json.dumps(r, ensure_ascii=False), flush=True)
        json.dump(results, open(outpath, "w"), ensure_ascii=False, indent=1)
    st = subprocess.run(["git", "status", "--porcelain", "--", "src"], capture_output=True, text=True).stdout
    print("git status src after:", repr(st))


if __name__ == "__main__":
    main()
