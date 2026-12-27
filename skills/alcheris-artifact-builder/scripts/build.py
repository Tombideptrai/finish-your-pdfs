"""Puts an activity together.  python build.py <src> <out> --title "When should you reorder?" [--art art] [--preset portrait]
<src> holds index.html, styles.css and app.js. index.html links styles.css and script.js in the usual way.
script.js becomes: kit.js + stage.js, DATA and ART (only with --art) + app.js. In app.js use  ART["base.webp"]  as an image address.
Writes index.html, styles.css, script.js, one.html (opens anywhere) and definition.json (what Alcheris saves)."""
import argparse, base64, glob, json, os, re, sys
p = argparse.ArgumentParser(); p.add_argument('src'); p.add_argument('out'); p.add_argument('--title', required=True); p.add_argument('--art'); p.add_argument('--preset')
a = p.parse_args(); here = os.path.dirname(os.path.abspath(__file__)); skill = os.path.dirname(here)
read = lambda f: open(f, encoding='utf8').read()
html, css, js = read(f'{a.src}/index.html'), read(f'{a.src}/styles.css'), read(f'{a.src}/app.js')
parts = [read(f'{skill}/assets/kit/kit.js')]
if a.art:
    pics = {os.path.basename(f): 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in sorted(glob.glob(f'{a.art}/*.webp'))}
    if os.path.exists(f'{a.art}/parts.json'): parts += [read(f'{skill}/assets/render/stage.js'), 'const DATA = ' + read(f'{a.art}/parts.json') + ';']
    parts.append('const ART = ' + json.dumps(pics) + ';')
script = '\n'.join(parts + [js]); os.makedirs(a.out, exist_ok=True)
def write(name, text): open(f'{a.out}/{name}', 'w', encoding='utf8', newline='\n').write(text)
write('index.html', html); write('styles.css', css); write('script.js', script)
one, n = re.subn(r'<link[^>]+styles\.css[^>]*>', lambda m: f'<style>\n{css}</style>', html); one, k = re.subn(r'<script[^>]+script\.js[^>]*>\s*</script>', lambda m: f'<script>\n{script}</script>', one)
if n != 1 or k != 1: sys.exit('index.html must link styles.css and script.js once each')
write('one.html', one.replace('</head>', '<style>html, body { overflow: auto !important; }</style></head>', 1)) # opened by itself it must scroll; the player sizes the real one
d = json.loads(re.search(r'```json\n(.*?)```', read(f'{skill}/references/contract.md'), re.S)[1]); d['title'] = a.title
if a.preset: d.setdefault('viewport', {})['preset'] = a.preset
for path, text in (('/index.html', html), ('/styles.css', css), ('/script.js', script)): d['files'][path]['content'] = text
write('definition.json', json.dumps(d, ensure_ascii=False))
size = len(html) + len(css) + len(script); print(f'{size // 1000} KB of 200 KB'); sys.exit(1 if size > 200000 else 0)
