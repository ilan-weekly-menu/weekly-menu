#!/usr/bin/env python3
"""Recompute the CSP hashes in index.html after editing inline script/style.

Usage: python3 tools/csp-hashes.py
The policy allows only this site's own scripts, the inline blocks whose
SHA-256 hashes are listed, embedded fonts, and connections to Supabase.
"""
import base64, hashlib, pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
p = root / 'index.html'
s = p.read_text()

def hashes(tag):
    out = []
    for m in re.finditer(rf'<{tag}>(.*?)</{tag}>', s, re.S):
        digest = base64.b64encode(hashlib.sha256(m.group(1).encode()).digest()).decode()
        out.append(f"'sha256-{digest}'")
    return out

scripts, styles = hashes('script'), hashes('style')
if not scripts or not styles:
    sys.exit('inline script/style not found; refusing to write a broken policy')

policy = (
    "default-src 'none'; "
    f"script-src 'self' {' '.join(scripts)}; "
    f"style-src {' '.join(styles)}; "
    "style-src-attr 'unsafe-inline'; "
    "img-src 'self'; font-src data:; "
    "connect-src https://btbqngxgxsvbcocxxdhk.supabase.co; "
    "manifest-src 'self'; worker-src 'self'; "
    "base-uri 'none'; form-action 'none'"
)
new, n = re.subn(r'<meta http-equiv="Content-Security-Policy" content="[^"]*">',
                 f'<meta http-equiv="Content-Security-Policy" content="{policy}">', s)
if n != 1:
    sys.exit(f'expected exactly one CSP meta tag, found {n}')
p.write_text(new)
print(f'CSP updated: {len(scripts)} inline scripts, {len(styles)} inline styles')
