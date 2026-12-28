import asyncio, json, urllib.request
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-proxy-server'])
        pg = await b.new_page(viewport={'width': 1440, 'height': 1000})
        await pg.goto('http://127.0.0.1:3000/en#contact', wait_until='networkidle')
        await pg.click('button[type=submit]:has-text("Send")'); await pg.wait_for_timeout(1500)
        print('empty submit ->', (await pg.inner_text('p[role=status]')).strip())
        await pg.fill('input[name=name]', 'Test Lead (Claude E2E)')
        await pg.fill('input[name=company]', 'Foxcode QA')
        await pg.fill('input[name=email]', 'qa@foxcode.test')
        await pg.fill('input[name=phone]', '+968 9000 0000')
        await pg.fill('textarea[name=description]', 'End-to-end test of the website contact form into Strapi.')
        await pg.click('label:has-text("$30k - $60k")')
        await pg.click('button[type=submit]:has-text("Send")'); await pg.wait_for_timeout(2500)
        print('valid submit ->', (await pg.inner_text('p[role=status]')).strip())
        await pg.locator('#contact').screenshot(path='/home/claude/fx/log/e2e-6-form.png')
        await b.close()
asyncio.run(main())
PW=open('/home/claude/fx/cms/seed/.admin-password').read().strip()
op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def req(m,p,d=None,t=None):
    r=urllib.request.Request('http://127.0.0.1:1337'+p,method=m,data=json.dumps(d).encode() if d else None,headers={'Content-Type':'application/json',**({'Authorization':'Bearer '+t} if t else {})})
    return json.load(op.open(r))
t=req('POST','/admin/login',{'email':'admin@foxcode.test','password':PW})['data']['token']
r=req('GET','/content-manager/collection-types/api::lead.lead?sort=createdAt:DESC&pageSize=1',t=t)
print('latest lead in Strapi ->', {k:r['results'][0][k] for k in ['name','company','email','budget','locale','status']})
