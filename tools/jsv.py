#!/usr/bin/env python3
"""Run after editing any js/*.js file: updates the ?v=<hash> on every <script src="/js/...">
in index.html, so browsers and the Apricota app load the new code right away.
Usage (from the repo root): python3 tools/jsv.py   (add --check to only report stale versions)"""
import hashlib, os, re, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
p = os.path.join(root, 'index.html'); s = open(p, encoding='utf-8').read(); bad = []
def fix(m):
    name = m.group(1); f = os.path.join(root, 'js', name + '.js')
    h = hashlib.sha1(open(f, 'rb').read()).hexdigest()[:10]
    if m.group(2) != h: bad.append(name)
    return '/js/%s.js?v=%s' % (name, h)
s2 = re.sub(r'/js/([\w-]+)\.js\?v=(\w+)', fix, s)
if '--check' in sys.argv:
    print('stale: ' + ', '.join(bad) if bad else 'all js versions up to date'); sys.exit(1 if bad else 0)
if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
print('updated: ' + ', '.join(bad) if bad else 'all js versions up to date')
