#!/usr/bin/env python3
"""Refresh blog/shell/ from the live site, so new guides match its header, footer, styles and forms.
Usage: python3 blog/scripts/snapshot.py"""
import pathlib, re, urllib.request

BASE = 'https://www.educatindia.com'
OUT = pathlib.Path(__file__).resolve().parent.parent / 'shell'


def get(path):
    with urllib.request.urlopen(BASE + path) as r:
        return r.read().decode('utf-8')


page = get('/guides/dba-vs-phd')
styles = ''.join(re.findall(r'<style>.*?</style>', page, flags=re.S))
icon = re.search(r'<link rel="icon"[^>]*>', page).group(0)
fonts = re.search(r'<link href="https://fonts.googleapis.com[^>]*>', page).group(0)
org = next(s for s in re.findall(r'<script type="application/ld\+json">.*?</script>', page, flags=re.S) if '"Organization"' in s and '@graph' in s)
body = page[page.index('<body>'):]
top = body[:body.index('<main id="main">')]
bottom = body[body.index('</main>') + len('</main>'):]
(OUT / 'head.html').write_text('\n'.join([icon, '<link rel="preconnect" href="https://fonts.googleapis.com">', '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>', fonts, org, styles]))
(OUT / 'top.html').write_text(top)
(OUT / 'bottom.html').write_text(bottom)

for name, path in {'dba': '/dba-program', 'honorary-dba': '/honorary-dba', 'phd': '/phd-program'}.items():
    s = get(path)
    grid = s[s.index('<div class="ei-consult-grid">'):]
    grid = grid[:grid.index('</section>')]
    (OUT / f'form-{name}.html').write_text(grid.rstrip())
print('Snapshot saved to', OUT)
