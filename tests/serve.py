import http.server,os,re,sys,functools
ROOT=sys.argv[1]
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.mp4':'video/mp4','':'application/octet-stream'}
    def log_message(s,*a):pass
    def send_error(s,code,*a,**k):
        if code==404 and os.path.isfile(ROOT+'/404.html'):
            b=open(ROOT+'/404.html','rb').read(); s.send_response(404); s.send_header('Content-Type','text/html; charset=utf-8'); s.send_header('Content-Length',str(len(b))); s.end_headers(); s.wfile.write(b); return
        super().send_error(code,*a,**k)
    def do_GET(s):
        r=s.headers.get('Range');p=s.translate_path(s.path)
        if not r or not os.path.isfile(p): return super().do_GET()
        n=os.path.getsize(p);a,b=re.match(r'bytes=(\d*)-(\d*)',r).groups();a=int(a or 0);b=min(int(b) if b else n-1,n-1)
        s.send_response(206);s.send_header('Content-Type',s.guess_type(p));s.send_header('Accept-Ranges','bytes');s.send_header('Content-Range',f'bytes {a}-{b}/{n}');s.send_header('Content-Length',str(b-a+1));s.end_headers()
        try:
            with open(p,'rb') as f: f.seek(a);s.wfile.write(f.read(b-a+1))
        except (BrokenPipeError,ConnectionResetError):pass
http.server.ThreadingHTTPServer(('',int(sys.argv[2])),functools.partial(H,directory=ROOT)).serve_forever()
