#!/usr/bin/env python3
"""Build the SPACE EYE site.  python3 tools/build.py [web|artifact]  ->  dist/ or dist-artifact/

Arabic pages come from src/views; English is the same markup passed through src/en.json.
The build stops if a sentence has no translation, a link leads nowhere, or a file is missing."""
import re,json,sys,hashlib,shutil,pathlib,html,datetime
ROOT=pathlib.Path(__file__).resolve().parent.parent; SRC=ROOT/'src'; ASSETS=ROOT/'assets'
TARGET=sys.argv[1] if len(sys.argv)>1 else 'web'; WEB=TARGET=='web'; OUT=ROOT/('dist' if WEB else 'dist-artifact'); IX='' if WEB else 'index.html'
SITE='https://spaceeye.onrender.com/'; TODAY=datetime.date.today().isoformat()
rd=lambda p:(SRC/p).read_text(encoding='utf-8')
ROUTES=json.loads(rd('routes.json')); EN=json.loads(rd('en.json')); BOOKS=json.loads(rd('data/booklets.json'))
SLUG=['b-'+b['p'][0].split('-')[0] for b in BOOKS]; assert len(set(SLUG))==len(SLUG)
HOME_IDS={'top','about','offer','works-wall'}
PLACE={'process':'services','faq':'contact','brief':'contact','ask-app':'contact','work':'reels','motion':'reels','sites':'digital'}
AR=re.compile('[\u0600-\u06ff]'); TOK=re.compile(r'<!--.*?-->|<[^>]+>|[^<]+',re.S); missing=set(); used=set()

# ---------- content made from data ----------
GROUPS=[('phys','فيزياء بالعربي'),('phen','فيزياء بالإنكليزي'),('bio','أحياء'),('math','رياضيات'),('ger','ألماني'),('reels','ريلز وفيديوهات'),('sites','مواقع ومنصات')]
def works():
    g={k:[] for k,_ in GROUPS}
    for m in re.finditer(r'<button class="fb-tab"[^>]*data-b="(\d+)" data-c="(\w+)".*?im-([\w-]+)".*?<b([^>]*)>(.*?)</b><small>(.*?)</small>',rd('views/booklets.html')):
        i,c,img,attr,t,s=m.groups(); g[c].append((f'#b{int(i)+1}',img,attr,t,s))
    d=json.loads(rd('data/works.json'))
    for k in ('reels','sites'): g[k]=[(w['to'],w['img'],' dir="ltr"' if not AR.search(w['t']) else '',w['t'],w['s']) for w in d[k]]
    assert sum(len(v) for k,v in g.items() if k not in('reels','sites'))==len(BOOKS)
    return g
def works_list():
    from PIL import Image
    out=[]
    for k,name in GROUPS:
        li=[]
        for to,img,attr,t,s in WORKS[k]:
            w,h=Image.open(ASSETS/'img/t'/f'{img}.webp').size; p=f'{{{{up}}}}img/t/{img}.webp'
            li.append(f'<li><a class="wl-a{" wide" if w>h else ""}" href="{to}" data-img="{p}"><img src="{p}" width="{w}" height="{h}" loading="lazy" decoding="async" alt=""><span><b{attr}>{t}</b><small>{s}</small></span></a></li>')
        out.append(f'<section class="wl-g" data-c="{k}" aria-labelledby="g-{k}"><h3 id="g-{k}">{name}<i>{len(li)}</i></h3><ul>'+'\n'.join(li)+'</ul></section>')
    return '\n'.join(out)
WORKS=works()
MACRO={'works_list':works_list,'works_chips':lambda:''.join(f'<button type="button" data-c="{k}" aria-pressed="false">{n}</button>' for k,n in GROUPS),'booklets_json':lambda:rd('data/booklets.json').strip()}

# ---------- language ----------
def tr(s):
    k=s.strip()
    if not k or not AR.search(k): return s
    v=EN.get(k)
    if v is None: missing.add(k); return s
    used.add(k); return s.replace(k,v)
def english(h):
    out=[]; force=None; keep=0   # keep: depth inside an element marked data-keep, whose Arabic is part of the artwork
    for x in TOK.findall(h):
        if x.startswith('<!--'): continue
        if x.startswith('<'):
            void=x.endswith('/>') or re.match(r'<(br|img|input|meta|link|source|hr)\b',x)
            if keep: keep+=0 if void else (-1 if x.startswith('</') else 1); out.append(x); continue
            if ' data-keep' in x: keep=1; out.append(x.replace(' data-keep','')); continue
            m=re.search(r' data-en="([^"]*)"',x); force=m.group(1) if m else force
            x=re.sub(r' data-en="[^"]*"','',x)
            x=re.sub(r'(\s(?:aria-label|placeholder|alt|title|data-t|data-s|value|aria-roledescription|aria-valuetext|content)=")([^"]*)"',lambda m:m.group(1)+tr(m.group(2))+'"',x)
        elif x.strip() and not keep:
            if force is not None: x=x.replace(x.strip(),force); force=None
            elif '{{split' in x: x=re.sub(r'\{\{(splitw?):(.*?)\}\}',lambda m:'{{%s:%s}}'%(m.group(1),tr(m.group(2))),x)
            else: x=tr(x)
        out.append(x)
    h=''.join(out).replace('M5 12h14M13 6l6 6-6 6" class="fl"','@L@').replace('M19 12H5M11 6l-6 6 6 6','M5 12h14M13 6l6 6-6 6').replace('@L@','M19 12H5M11 6l-6 6 6 6"')
    return h
def arabic(h): return re.sub(r' data-en="[^"]*"| data-keep','',re.sub(r'<!--.*?-->','',h,flags=re.S)).replace('" class="fl"','"')
def splits(h):
    w=lambda tag,s:' '.join((f'<span class="hw"><span style="--i:{i}">{x}</span></span>' if tag=='split' else f'<span style="--w:{i}">{x}</span>') for i,x in enumerate(s.split()))
    return re.sub(r'\{\{(splitw?):(.*?)\}\}',lambda m:w(m.group(1),m.group(2)),h)

# ---------- addresses ----------
def up_of(lang,r): return {('ar',True):'',('ar',False):'../',('en',True):'../',('en',False):'../../'}[(lang,r=='home')]
def url(r,lang,up):
    d=('en/' if lang=='en' else '')+('' if r=='home' else r+'/')
    return (up+d+IX) or './'
def link(h,r,lang,up):
    if h in ROUTES: return url(h,lang,up)
    if h=='main' or h in HOME_IDS and r=='home' or h in ('list','sky') and r=='works': return '#'+h
    m=re.fullmatch(r'b(\d+)',h)
    if m: to,a='booklets',SLUG[int(m.group(1))-1]
    elif h in PLACE: to,a=PLACE[h],h
    elif h.startswith('need-'): to,a='contact',h
    elif h.startswith('v-'): to,a='reels',h
    elif h.startswith('s-'): to,a='digital',h
    elif h.startswith('sky-'): to,a='works',h
    else: raise SystemExit(f'unknown link #{h} on {r}')
    links.add((to,a)); return ('' if to==r else url(to,lang,up))+'#'+a
links=set()

# ---------- page ----------
SERVICE='identity booklets reels editing photo digital'.split()
NAV={**{s:'services' for s in SERVICE},'identity':'identity'}; TAB={'home':'home','services':'services','works':'works','contact':'contact',**{s:'services' for s in SERVICE}}
def chrome(h,r,lang,up):
    key=NAV.get(r,r)
    h=re.sub(r'(<a href="[^"]*") data-nav="(\w+)"',lambda m:m.group(1)+f' data-nav="{m.group(2)}"'+(' aria-current="page"' if m.group(2)==r else ' aria-current="true"' if m.group(2)==key else ''),h)
    h=re.sub(r'data-tb="(\w+)"',lambda m:m.group(0)+(' aria-current="true"' if m.group(1)==TAB.get(r,'more') else ''),h)
    a,b=h.index('<div class="sheet"'),h.index('</div>',h.index('</nav>',h.index('<div class="sheet"')))
    return h[:a]+re.sub(rf'(<a href="#{r}")',r'\1 aria-current="page"',h[a:b])+h[b:]
CSP="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; media-src 'self'; connect-src 'self'; frame-src https://www.youtube-nocookie.com; manifest-src 'self'; worker-src 'self'; form-action 'self'; base-uri 'none'; object-src 'none'; require-trusted-types-for 'script'; trusted-types spaceeye"
def head(r,lang,up,ver):
    R=ROUTES[r]; i=lang=='en'; name='SPACE EYE · '+('Vision Beyond Orbit' if i else 'رؤية تتجاوز المدار'); title=name if r=='home' else R['t'][i]+' · SPACE EYE'; desc=R['d'][i]
    ab=lambda l:SITE+('en/' if l=='en' else '')+('' if r=='home' else r+'/'); e=html.escape; a=f'{up}a/{ver}/'
    fonts=['kufam-arabic-wght-normal','ibm-plex-sans-arabic-arabic-400-normal'] if not i else ['space-grotesk-latin-700-normal','ibm-plex-sans-arabic-latin-400-normal']
    ld=[{'@context':'https://schema.org','@type':'Organization','name':'SPACE EYE','url':SITE,'logo':SITE+'icons/512.png','slogan':'Vision Beyond Orbit' if i else 'رؤية تتجاوز المدار','telephone':'+9647705343096','areaServed':'IQ','address':{'@type':'PostalAddress','addressLocality':'Baghdad','addressCountry':'IQ'},'sameAs':['https://www.instagram.com/space.e.g/']}] if r=='home' else [{'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'Home' if i else 'الرئيسية','item':SITE+('en/' if i else '')},{'@type':'ListItem','position':2,'name':R['t'][i],'item':ab(lang)}]}]
    o=['<meta charset="utf-8">']
    if WEB: o.append(f'<meta http-equiv="Content-Security-Policy" content="{CSP}">')
    o+=['<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',f'<title>{e(title)}</title>',f'<meta name="description" content="{e(desc)}">','<meta name="referrer" content="strict-origin-when-cross-origin">','<meta name="theme-color" content="#0A0E1C">','<meta name="color-scheme" content="dark">','<meta name="format-detection" content="telephone=no">']
    if not WEB and r=='home': o.append(f'<meta name="claude:search" content="{e(R["d"][0])} {e(R["d"][1])}">')
    if r=='privacy': o.append('<meta name="robots" content="index, follow">')
    o+=[f'<link rel="icon" href="{up}favicon.ico" sizes="32x32">',f'<link rel="icon" href="{up}favicon.svg" type="image/svg+xml">',f'<link rel="apple-touch-icon" href="{up}apple-touch-icon.png">']
    if WEB: o.append(f'<link rel="manifest" href="{up}site.webmanifest">')
    o+=[f'<link rel="preload" href="{up}fonts/{f}.woff2" as="font" type="font/woff2" crossorigin>' for f in fonts]
    if r=='booklets': o+=[f'<link rel="preload" href="{up}img/p1-1.webp" as="image" type="image/webp" fetchpriority="high">']
    o+=[f'<link rel="stylesheet" href="{a}site.css">',f'<script src="{a}boot.js"></script>',f'<link rel="modulepreload" href="{a}core.js">',f'<script type="module" src="{a}{R["js"]}.js"></script>']
    o+=[f'<link rel="canonical" href="{ab(lang)}">',f'<link rel="alternate" hreflang="ar" href="{ab("ar")}">',f'<link rel="alternate" hreflang="en" href="{ab("en")}">',f'<link rel="alternate" hreflang="x-default" href="{ab("ar")}">']
    img=f'{SITE}og/{lang}-{r}.jpg'
    for p,v in (('og:type','website'),('og:site_name','SPACE EYE'),('og:locale','en_US' if i else 'ar_IQ'),('og:locale:alternate','ar_IQ' if i else 'en_US'),('og:url',ab(lang)),('og:title',title),('og:description',desc),('og:image',img),('og:image:type','image/jpeg'),('og:image:width','1200'),('og:image:height','630'),('og:image:alt',('SPACE EYE: ' if i else 'SPACE EYE، ')+R['t'][i])): o.append(f'<meta property="{p}" content="{e(v)}">')
    o.append('<meta name="twitter:card" content="summary_large_image">'); o+=[f'<script type="application/ld+json">{json.dumps(x,ensure_ascii=False)}</script>' for x in ld]
    return '\n'.join(o)
def page(r,lang,ver):
    up=up_of(lang,r); i=lang=='en'
    sw=f'<a class="lang-sw" href="{url(r,"ar",up)}" hreflang="ar" lang="ar">عربي</a>' if i else f'<a class="lang-sw" href="{url(r,"en",up)}" hreflang="en" lang="en" aria-label="EN: English version">EN</a>'
    top,view,bot=chrome(rd('top.html'),r,lang,up),rd(f'views/{r}.html'),rd('bottom.html')
    view=re.sub(r'\{\{(works_list|works_chips|booklets_json)\}\}',lambda m:MACRO[m.group(1)](),view)
    blink=re.search(r'<div class="blink".*?</svg></div>',bot,re.S).group(0); bot=bot.replace(blink,'')
    parts=[blink,top,f'<main id="main" tabindex="-1">\n<div class="view" data-view="{r}">\n'+view+'</div>\n</main>\n',bot]
    b=''.join(english(p) if i else arabic(p) for p in parts); b=splits(b)
    b=b.replace('{{lang}}',sw).replace('{{contact}}',url('contact',lang,up)).replace('{{up}}',up)
    b=re.sub(r'(<a\b[^>]*?\shref=")#([\w-]+)"',lambda m:f'{m.group(1)}{link(m.group(2),r,lang,up)}"',b)
    b=re.sub(r'((?:src|poster)=")(img|media)/',rf'\g<1>{up}\2/',b)
    assert '{{' not in b,(r,re.findall(r'\{\{.{0,30}',b)[:3])
    ids=re.findall(r'\sid="([^"]+)"',b); dup={x for x in ids if ids.count(x)>1}; assert not dup,(r,dup)
    return f'<!DOCTYPE html>\n<html lang="{lang}" dir="{"ltr" if i else "rtl"}" data-r="{r}"'+('' if WEB else ' data-ix="index.html"')+f'>\n<head>\n{head(r,lang,up,ver)}\n</head>\n<body>\n{b}</body>\n</html>\n',ids

# ---------- write ----------
def css():
    s='\n'.join(rd('css/'+f) for f in ('fonts.css','site.css','eye.css','works.css','pages.css'))
    s=re.sub(r'url\((["\']?)img/',r'url(\1../../img/',s)
    dome=sorted(set(re.findall(r'class="dt[^"]* im-([\w-]+)"',rd('views/home.html'))))
    s+='\n/* phones get small covers in the dome */\n@media (max-width:979px){'+''.join(f'.dome .im-{n}{{background-image:url(../../img/t/{n}.webp)}}' for n in dome)+'}\n'
    s+='/* nothing is fetched for the dome before it is close */\n.js .dome:not(.near) .dt{background-image:none!important}\n'
    return s
if __name__=='__main__':
    if OUT.exists(): shutil.rmtree(OUT)
    OUT.mkdir(); shutil.copytree(ASSETS,OUT,dirs_exist_ok=True); shutil.copytree(SRC/'fonts',OUT/'fonts'); shutil.copytree(SRC/'static',OUT,dirs_exist_ok=True); (OUT/'data').mkdir(exist_ok=True); shutil.copy(SRC/'data/sky.json',OUT/'data/sky.json')
    files={'site.css':css()}|{p.name:p.read_text(encoding='utf-8') for p in sorted((SRC/'js').glob('*.js'))}
    ver=hashlib.sha1(''.join(k+v for k,v in files.items()).encode()).hexdigest()[:10]; (OUT/'a'/ver).mkdir(parents=True)
    for k,v in files.items(): (OUT/'a'/ver/k).write_text(v,encoding='utf-8')
    IDS={}; PAGES={}
    for lang in ('ar','en'):
        for r in ROUTES:
            h,ids=page(r,lang,ver); IDS[(r,lang)]=set(ids); f=OUT/('en' if lang=='en' else '')/('' if r=='home' else r)/'index.html'; f.parent.mkdir(parents=True,exist_ok=True); f.write_text(h,encoding='utf-8'); PAGES[str(f.relative_to(OUT))]=h
    if missing: raise SystemExit('NO ENGLISH FOR:\n'+'\n'.join(sorted(missing)))
    for to,a in links:
        if a.startswith(('need-','ask-','b-','sky-')): continue
        assert a in IDS[(to,'ar')],f'#{a} does not exist on {to}'
    if WEB:
        import extras; extras.write(OUT,ver,ROUTES,SITE,TODAY,SRC)
    import check; check.run(OUT,PAGES,WEB)
    print(TARGET,'built',ver,len(PAGES),'pages; unused translations:',len(set(EN)-used))
