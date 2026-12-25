"""Render the social card and PNG favicon from the portfolio's own assets.
Requires Playwright for Python and Chromium. Set CHROME_PATH to use a local browser.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, tempfile

root=Path(__file__).resolve().parents[1]/'public'
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROME_PATH'))
    page=browser.new_page(viewport={'width':1200,'height':630})
    blank=Path(tmp)/'index.html'
    blank.write_text('<!doctype html>')
    page.goto(blank.as_uri())
    base='<base href="'+(root/'assemblage').as_uri()+'/">'
    page.set_content('''<!doctype html><html lang="fr">'''+base+'''<meta charset="utf-8">
<style>
@font-face{font-family:Signature;src:url(nom.woff2)}
@font-face{font-family:Inter;src:url(inter700.woff2)}
*{box-sizing:border-box}body{margin:0;background:#062b21;color:white;font-family:Inter}
main{position:relative;width:1200px;height:630px;overflow:hidden;
background:radial-gradient(ellipse 590px 480px at 76% 40%,#277951 0%,#0c4936 51%,transparent),linear-gradient(125deg,#041e18,#09362a)}
main:before{content:"";position:absolute;inset:0;background:radial-gradient(#c5f87c52 1.5px,transparent 1.65px) 0 0 / 22px 22px;mask-image:radial-gradient(ellipse 440px 405px at 75% 48%,#000,transparent)}
section{position:absolute;width:664px;height:664px;top:-18px;left:550px;filter:contrast(1.08) saturate(1.15)}
section:before,section:after{content:"";position:absolute;inset:7%;border-radius:50%;border:1px solid #c5f87c35}
section:after{inset:2%;border-color:#c5f87c1f}
section img{width:100%;position:absolute;z-index:1}
header{display:flex;align-items:center;gap:19px;color:#c5f87c;font-size:25px;letter-spacing:-.8px}
header svg{width:56px;height:56px}
article{position:absolute;left:72px;top:119px}
h1{font:166px/1 Signature;letter-spacing:-.077em;margin:31px 0 18px -7px}
span{color:#c5f87c}p{font-size:54px;line-height:1.03;letter-spacing:-.055em;margin:0}
</style>
<main><article><header>MARK Freelance depuis 2022</header><h1>Rayzk<span>.</span></h1><p>Configurateur<br>Minecraft</p></article>
<section><img src="base.webp" style="top:41.13636%"><img src="game.webp" style="top:25.15152%"><img src="menus.webp" style="top:11.06061%"></section></main>
'''.replace('MARK',(root/'assemblage/r.svg').read_text().replace('#03613e','#c5f87c')))
    page.evaluate("document.fonts.ready")
    assert page.evaluate("document.fonts.check('166px Signature') && Array.from(document.images).every(i=>i.naturalWidth)")
    page.screenshot(path=root/'social/discord-preview.png')
    page.set_viewport_size({'width':64,'height':64})
    page.set_content(base+'<style>body{margin:0;background:#eff7ef;border-radius:13px;padding:4px}</style><img src="r.svg" width="56">')
    page.screenshot(path=root/'logos/favicon.png',omit_background=True)
    browser.close()
