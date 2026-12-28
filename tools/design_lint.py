#!/usr/bin/env python3
"""Design-token lint for Aequorlimus (IBM Carbon adapted).
Checks HTML/CSS for raw colors, spacing, radius, font-size, shadow, component sizes.
Usage: design_lint.py <project_root>"""
import re, sys, pathlib

root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.').resolve()
SPACE = re.compile(r'^(margin|padding)(-(top|right|bottom|left|inline|block))?$|^(gap|row-gap|column-gap)$')
SIZE = re.compile(r'^(width|height|min-width|max-width|min-height|max-height)$')
CHECK = {
    'border-radius': 'radius',
    'font-size': 'font-size',
    'box-shadow': 'shadow',
}
TOKENS = {'tokens.css'}
issues = []

def strip_comments(s):
    return re.sub(r'/\*.*?\*/', '', s, flags=re.S)

def scan_css(path, css, prefix=''):
    css = strip_comments(css)
    css = re.sub(r'@media[^{]+', '@media ', css)
    for m in re.finditer(r'([-\w]+)\s*:\s*([^;{}]+)', css):
        prop, val = m.group(1).strip().lower(), m.group(2).strip()
        if prop.startswith('--') or 'var(' in val and re.fullmatch(r'var\([^)]*\)', val):
            continue
        kind = CHECK.get(prop)
        if kind is None and SPACE.match(prop):
            kind = 'spacing'
        if kind is None and SIZE.match(prop):
            kind = 'size'
        if kind is None:
            continue
        raw = re.sub(r'var\([^)]*\)', '', val)
        # allow clamp() only if fully token-driven (handled above); raw px/ch/rem inside clamp is flagged
        pxs = re.findall(r'(?<![\w.-])(\d+(?:\.\d+)?)px', raw)
        if kind == 'shadow' and re.search(r'rgba?\(', raw):
            issues.append(f'{path}{prefix}: [{kind}] raw color/shadow: {prop}: {val}')
        if pxs and not (kind == 'size' and prop in ('height','min-height','width','min-width') and all(float(x) <= 3 for x in pxs)):
            issues.append(f'{path}{prefix}: [{kind}] raw px: {prop}: {val}')

def scan_colors(path, css, prefix=''):
    css = strip_comments(css)
    body = re.sub(r'(^|[;{])\s*--[\w-]+\s*:[^;]+', r'\1', css)
    for m in re.finditer(r'#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)', body):
        issues.append(f'{path}{prefix}: [color] raw color: {m.group(0)}')

for p in sorted(root.rglob('*')):
    if not p.is_file() or '.git' in p.parts or p.suffix not in ('.css', '.html', '.svg'):
        continue
    rel = p.relative_to(root)
    txt = p.read_text(encoding='utf-8', errors='ignore')
    if p.suffix == '.css':
        if p.name in TOKENS:
            continue
        scan_css(rel, txt); scan_colors(rel, txt)
    elif p.suffix == '.html':
        for i, m in enumerate(re.finditer(r'<style[^>]*>(.*?)</style>', txt, re.S)):
            scan_css(rel, m.group(1), f' <style#{i+1}>'); scan_colors(rel, m.group(1), f' <style#{i+1}>')
        for m in re.finditer(r'style\s*=\s*"([^"]*)"', txt):
            if m.group(1).strip():
                issues.append(f'{rel}: [inline] inline style attribute: {m.group(1)[:60]}')
        if '/assets/tokens.css' not in txt:
            issues.append(f'{rel}: [link] missing <link rel="stylesheet" href="/assets/tokens.css">')

if issues:
    print(f'FAIL — {len(issues)} issue(s):')
    for i in issues[:80]: print(' -', i)
    if len(issues) > 80: print(f' ... and {len(issues)-80} more')
    sys.exit(1)
print('PASS — no raw design values found')
