"""Small covers for phones, the dome, the observatory and the eyes, plus the site icons. Run after adding a work."""
import re,json,pathlib,subprocess
from PIL import Image
ROOT=pathlib.Path(__file__).resolve().parent.parent; IMG=ROOT/'assets/img'; T=IMG/'t'; T.mkdir(exist_ok=True)
v=lambda f:(ROOT/'src'/f).read_text(encoding='utf-8')
names=set(re.findall(r'class="dt[^"]* im-([\w-]+)"',v('views/home.html')))|{b['p'][0] for b in json.loads(v('data/booklets.json'))}|{w['img'] for g in json.loads(v('data/works.json')).values() for w in g}
for f in (ROOT/'src/views').glob('*.html'):
    for p in re.findall(r'data-pics="([^"]+)"',f.read_text(encoding='utf-8')): names|=set(p.split(','))
n=0
for x in sorted(names):
    src=IMG/f'{x}.webp'; src=src if src.exists() else ROOT/f'src/art/{x}.png'; im=Image.open(src).convert('RGB'); w=480 if im.width>im.height else 320
    im.resize((w,round(im.height*w/im.width)),Image.LANCZOS).save(T/f'{x}.webp',quality=74,method=6); n+=1
for old in T.glob('*.webp'):
    if old.stem not in names: old.unlink()
print(n,'small pictures',sum(p.stat().st_size for p in T.glob('*.webp'))//1024,'KB')
