import os

d = r'c:\Users\GATUZO JUNIOR PC\Desktop\system\library'

# HTML files
html_files = [f for f in os.listdir(d) if f.endswith('.html')]
for fname in html_files:
    path = os.path.join(d, fname)
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()
    original = content
    content = content.replace('./images/', './')
    content = content.replace('src="js/app.js"', 'src="app.js"')
    content = content.replace('src="js/drm.js"', 'src="drm.js"')
    if content != original:
        with open(path, 'w', encoding='utf-8') as f:
            f.write(content)
        print('Fixed HTML:', fname)

# app.js
js_path = os.path.join(d, 'app.js')
with open(js_path, 'r', encoding='utf-8') as f:
    js = f.read()
js_orig = js
js = js.replace('images/', '')
if js != js_orig:
    with open(js_path, 'w', encoding='utf-8') as f:
        f.write(js)
    print('Fixed: app.js')

# style.css - replace broken background image with a gradient fallback
css_path = os.path.join(d, 'style.css')
with open(css_path, 'r', encoding='utf-8') as f:
    css = f.read()
css_orig = css
css = css.replace(
    "url('../images/hero.png') center/cover no-repeat",
    "linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)"
)
if css != css_orig:
    with open(css_path, 'w', encoding='utf-8') as f:
        f.write(css)
    print('Fixed: style.css')

print('All done!')
