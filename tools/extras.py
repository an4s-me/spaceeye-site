"""Files around the pages: sitemap, robots, manifest, 404, offline page, service worker, security contact."""
import json,re,hashlib,html
def write(OUT,ver,ROUTES,SITE,TODAY,SRC):
    loc=lambda r,l:SITE+('en/' if l=='en' else '')+('' if r=='home' else r+'/')
    x=['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for r in ROUTES:
        for l in('ar','en'): x.append(f'<url><loc>{loc(r,l)}</loc><lastmod>{TODAY}</lastmod>'+''.join(f'<xhtml:link rel="alternate" hreflang="{h}" href="{loc(r,k)}"/>' for h,k in(('ar','ar'),('en','en'),('x-default','ar')))+'</url>')
    (OUT/'sitemap.xml').write_text('\n'.join(x+['</urlset>'])+'\n',encoding='utf-8')
    (OUT/'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n')
    (OUT/'site.webmanifest').write_text(json.dumps({'name':'SPACE EYE','short_name':'SPACE EYE','description':ROUTES['home']['d'][0],'lang':'ar','dir':'rtl','start_url':'./','scope':'./','display':'browser','background_color':'#0A0E1C','theme_color':'#0A0E1C','icons':[{'src':'icons/192.png','sizes':'192x192','type':'image/png'},{'src':'icons/512.png','sizes':'512x512','type':'image/png'},{'src':'icons/maskable-512.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]},ensure_ascii=False,indent=1),encoding='utf-8')
    wk=OUT/'.well-known'; wk.mkdir(exist_ok=True); (wk/'security.txt').write_text(f'Contact: https://wa.me/9647705343096\nExpires: {int(TODAY[:4])+1}-{TODAY[5:7]}-01T00:00:00Z\nPreferred-Languages: ar, en\nCanonical: {SITE}.well-known/security.txt\n')
    # one page for every address that does not exist, in both languages, with absolute paths
    import build
    t=(SRC/'404.html').read_text(encoding='utf-8'); off=(SRC/'offline.html').read_text(encoding='utf-8')
    sym=re.search(r'<svg width="0" height="0".*?</svg>\n',(SRC/'top.html').read_text(encoding='utf-8'),re.S).group(0)
    for name,s in(('404.html',t),('offline.html',off)): (OUT/name).write_text(s.replace('{{csp}}',html.escape(build.CSP)).replace('{{ver}}',ver).replace('{{symbols}}',sym),encoding='utf-8')
    # service worker: pages from the network first, versioned files from the cache
    pages={l:[('en/' if l=='en' else '')+('' if r=='home' else r+'/') for r in ROUTES] for l in('ar','en')}
    shell=[f'a/{ver}/{p.name}' for p in sorted((OUT/'a'/ver).iterdir())]+['data/sky.json','offline.html','favicon.svg']
    fonts=['fonts/'+f+'.woff2' for f in('kufam-arabic-wght-normal','kufam-latin-wght-normal','ibm-plex-sans-arabic-arabic-400-normal','ibm-plex-sans-arabic-arabic-500-normal','ibm-plex-sans-arabic-arabic-600-normal','ibm-plex-sans-arabic-latin-400-normal','ibm-plex-sans-arabic-latin-500-normal','ibm-plex-sans-arabic-latin-600-normal','space-grotesk-latin-700-normal','space-mono-latin-400-normal')]
    imgs=hashlib.sha1(b''.join(p.read_bytes() for p in sorted((OUT/'img').rglob('*.webp')))).hexdigest()[:8]
    sw=(SRC/'sw.js').read_text(encoding='utf-8')
    for k,v in(('__VER__',ver),('__IMG__',imgs),('__PAGES__',json.dumps(pages)),('__SHELL__',json.dumps(shell)),('__FONTS__',json.dumps(fonts))): sw=sw.replace(k,v)
    (OUT/'sw.js').write_text(sw,encoding='utf-8')
