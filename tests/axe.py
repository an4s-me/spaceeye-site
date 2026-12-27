import collections
from playwright.sync_api import sync_playwright
A=open('/home/claude/npm/node_modules/axe-core/axe.min.js').read(); R='home services works identity booklets reels editing photo digital studio products contact privacy'.split(); C=collections.OrderedDict()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    for w,h in((390,844),(1366,768)):
        for l in('ar','en'):
            cx=b.new_context(viewport={'width':w,'height':h},is_mobile=w<980,has_touch=w<980,reduced_motion='reduce',service_workers='block',bypass_csp=True); pg=cx.new_page()
            for r in R+['nothing']:
                pg.goto('http://localhost:8780/'+('en/' if l=='en' else '')+('' if r=='home' else r+'/')); pg.wait_for_timeout(900); pg.evaluate(A)
                for v in pg.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}).then(r=>r.violations.map(v=>[v.id,v.impact,v.nodes.length,v.nodes.slice(0,3).map(n=>n.target.join(' ')+' :: '+(n.any[0]?.message||n.all[0]?.message||'').slice(0,130))]))"): C.setdefault((v[0],v[1]),[]).append((l,w,r,v[2],v[3]))
            cx.close()
    b.close()
for k,v in C.items(): print(k,len(v),'pages'); [print('   ',x) for x in v[:4]]
print('kinds',len(C))
