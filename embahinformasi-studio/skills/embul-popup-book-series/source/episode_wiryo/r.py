import sys,base64,subprocess,mimetypes,os
from playwright.sync_api import sync_playwright
HTML="<style>@font-face{font-family:Fredoka;src:url(fredoka.ttf);font-weight:300 700}</style><canvas id=c width=1080 height=1920></canvas><script type=module src=scene.js></script>"
def route(r):
    p=r.request.url.split('http://x/')[1]
    if p=='':return r.fulfill(body=HTML,content_type='text/html')
    if not os.path.exists(p):return r.fulfill(status=404)
    r.fulfill(path=p,content_type='text/javascript' if p.endswith('.js') else 'font/ttf')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--font-render-hinting=none']);pg=b.new_page()
    pg.on('pageerror',lambda e:print('ERR',e));pg.on('console',lambda m:print(m.text))
    pg.route('http://x/**',route);pg.goto('http://x/')
    pg.wait_for_function('window.frame',timeout=60000);pg.evaluate("document.fonts.load('700 50px Fredoka').then(()=>1)")
    get=lambda t:base64.b64decode(pg.evaluate(f'frame({t})').split(',')[1])
    if sys.argv[1]=='stills':
        for t in sys.argv[2:]:open(f's_{t}.jpg','wb').write(get(float(t)))
    else:
        a,n,out=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
        import time;T0=time.time()
        ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','23','-maxrate','3500k','-bufsize','7000k','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
        i=a
        while i<n and time.time()-T0<250:ff.stdin.write(get(i/30));i+=1
        ff.stdin.close();ff.wait();print('NEXT',i,time.time()-T0)
