"""Collect the site's fonts from the fontsource packages, unmodified, and write the @font-face rules."""
import re,shutil,pathlib,sys
ROOT=pathlib.Path(__file__).resolve().parent.parent; OUT=ROOT/'src/fonts'; OUT.mkdir(exist_ok=True)
FS=pathlib.Path(sys.argv[1]); FV=pathlib.Path(sys.argv[2])
WANT=[('Kufam',FV/'kufam','index.css',['arabic','latin'],None),
 ('IBM Plex Sans Arabic',FS/'ibm-plex-sans-arabic',None,['arabic','latin'],[300,400,500,600,700]),
 ('Marhey',FS/'marhey',None,['arabic','latin'],[600]),('Aref Ruqaa',FS/'aref-ruqaa',None,['arabic'],[700]),('Lalezar',FS/'lalezar',None,['arabic','latin'],[400]),
 ('Space Grotesk',FS/'space-grotesk',None,['latin'],[400,500,700]),('Space Mono',FS/'space-mono',None,['latin'],[400,700])]
css=[]; lic=[]
for fam,d,idx,subs,ws in WANT:
    for f in ([idx] if idx else [f'{w}.css' for w in ws]):
        for b in re.findall(r'@font-face\s*{(.*?)}',(d/f).read_text(),re.S):
            u=re.search(r'files/([^)]*?\.woff2)',b).group(1); sub=next((s for s in subs if re.search(rf'-{s}-(?:\d|wght)',u)),None)
            if not sub or 'italic' in u: continue
            w=re.search(r'font-weight:\s*([\d ]+)',b).group(1).strip(); r=re.search(r'unicode-range:\s*([^;]+)',b).group(1).strip()
            shutil.copy(d/'files'/u,OUT/u)
            css.append(f'@font-face{{font-family:"{fam}";font-style:normal;font-weight:{w};font-display:swap;src:url(../../fonts/{u}) format("woff2");unicode-range:{r}}}')
    t=(d/'LICENSE').read_text(); lic.append(f'{fam}\n{t.splitlines()[0]}')
    ofl=t[t.index('This Font Software is licensed'):] if 'This Font Software is licensed' in t else ''
    if ofl and 'OFL' not in globals(): OFL=ofl
(ROOT/'src/css/fonts.css').write_text('\n'.join(css)+'\n')
(ROOT/'src/static/fonts-license.txt').write_text('Fonts used on this site, served unmodified.\n\n'+'\n\n'.join(lic)+'\n\n'+OFL,encoding='utf-8')
print(len(css),'faces',sum(p.stat().st_size for p in OUT.glob('*.woff2'))//1024,'KB')
