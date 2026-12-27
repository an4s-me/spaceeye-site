"""Refuse to ship a build with a missing file, a dead anchor, an outside request, or leftover Arabic on the English pages."""
import re,pathlib,html
OK_HOSTS={'wa.me','www.instagram.com','www.youtube.com','aql-iq.onrender.com','esam-run.onrender.com','esam-alshammari.onrender.com','kept-b2tk.onrender.com','esam-lab.onrender.com','exam-builder-0i6k.onrender.com','spaceeye.onrender.com'}
def run(OUT,PAGES,WEB):
    bad=[]; ids={p:set(re.findall(r'\sid="([^"]+)"',h)) for p,h in PAGES.items()}
    def file(base,u): return (OUT/base).parent.joinpath(u).resolve()
    for p,h in PAGES.items():
        for a,u in re.findall(r'\s(href|src|poster|action|data-sky|data-img|data-base)="([^"]*)"',h):
            u=html.unescape(u)
            if u.startswith(('tel:','data:')): continue
            if re.match(r'https?:',u):
                if u.split('/')[2] not in OK_HOSTS: bad.append((p,'host',u))
                if a!='href': bad.append((p,'outside request',u))
                continue
            path,_,frag=u.partition('#')
            if a=='data-base':
                if not file(p,path).is_dir(): bad.append((p,'dir',u))
                continue
            f=file(p,path) if path else (OUT/p).resolve(); f=f/'index.html' if f.is_dir() else f
            if not f.is_file(): bad.append((p,a,u)); continue
            if frag and not frag.startswith(('b-','need-','ask-','sky-')) and f.suffix=='.html':
                k=str(f.relative_to(OUT.resolve()))
                if k in ids and frag not in ids[k]: bad.append((p,'anchor',u))
        for pics,base in re.findall(r'data-base="([^"]*)" data-pics="([^"]*)"',h):
            for n in base.split(','):
                if not file(p,pics+n+'.webp').is_file(): bad.append((p,'eye picture',n))
        for u in re.findall(r'image" content="https://spaceeye\.onrender\.com/([^"]+)"',h):
            if WEB and not (OUT/u).is_file(): bad.append((p,'share picture',u))
        if len(re.findall(r'<h1',h))!=1: bad.append((p,'h1 count',len(re.findall(r'<h1',h))))
        if 'onclick=' in h or 'javascript:' in h or re.search(r'<script(?![^>]*(src=|application/(ld\+)?json))',h): bad.append((p,'inline script',''))
    for f in OUT.glob('a/*/*.css'):
        s=f.read_text(encoding='utf-8')
        for u in re.findall(r'url\((["\']?)([^)"\']+)\1\)',s):
            if u[1].startswith(('data:','#')): continue
            if not (f.parent/u[1]).resolve().is_file(): bad.append((f.name,'css file',u[1]))
        if '@import' in s: bad.append((f.name,'import',''))
    allow=re.compile(r'<span class="rv-in".*?(?=<figcaption|<span class="rv-c"|</button>)|lang="ar"[^>]*>[^<]*<',re.S)
    for p,h in PAGES.items():
        if not p.startswith('en/'): continue
        s=re.sub(r'<head>.*?</head>','',h,flags=re.S); s=allow.sub('',s); left=set(re.findall(r'[\u0600-\u06ff][^<"]*',s))
        if left: bad.append((p,'Arabic left',sorted(left)[:4]))
    if bad: raise SystemExit('CHECK FAILED:\n'+'\n'.join(map(str,bad[:40]))+f'\n{len(bad)} problems')
    print('check: every file and anchor exists, no outside request, no inline script')
