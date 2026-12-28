import asyncio, time, json, sys
from playwright.async_api import async_playwright
PW = open('/home/claude/fx/cms/seed/.admin-password').read().strip()
NEW = 'نبني حلولًا رقمية فعّالة\n*تُسرّع التحوّل الرقمي — من Strapi.*'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-proxy-server'])
        ctx = await b.new_context(viewport={'width': 1440, 'height': 1000}, locale='en-US')
        pg = await ctx.new_page()
        await pg.goto('http://127.0.0.1:1337/admin/auth/login', wait_until='networkidle')
        await pg.fill('input[name=email]', 'admin@foxcode.test')
        await pg.fill('input[name=password]', PW)
        await pg.click('button[type=submit]')
        await pg.wait_for_url('**/admin', timeout=30000); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/home/claude/fx/log/e2e-1-admin-home.png')
        await pg.goto('http://127.0.0.1:1337/admin/content-manager/single-types/api::home-page.home-page?plugins[i18n][locale]=ar', wait_until='networkidle')
        await pg.wait_for_timeout(2500)
        for _ in range(3):
            skip = pg.get_by_role('button', name='Skip')
            if await skip.count(): await skip.first.click(); await pg.wait_for_timeout(500)
        await pg.screenshot(path='/home/claude/fx/log/e2e-2-editor.png')
        # open first section (Hero) in the dynamic zone and edit its title
        await pg.get_by_role('button', name='Hero').first.click()
        await pg.wait_for_timeout(800)
        ta = pg.locator('textarea[name="sections.0.title"]')
        await ta.wait_for(timeout=10000)
        await ta.fill(NEW)
        await pg.screenshot(path='/home/claude/fx/log/e2e-3-edited.png')
        t0 = time.time()
        await pg.get_by_role('button', name='Publish').first.click()
        await pg.wait_for_timeout(2500)
        await pg.screenshot(path='/home/claude/fx/log/e2e-4-published.png')
        site = await ctx.new_page()
        await site.goto('http://127.0.0.1:3000/ar', wait_until='networkidle')
        h1 = await site.inner_text('h1')
        print('site h1 after publish:', h1.replace('\n', ' / '), f'({time.time()-t0:.1f}s after clicking Publish)')
        await site.screenshot(path='/home/claude/fx/log/e2e-5-site-updated.png')
        await b.close()
asyncio.run(main())
