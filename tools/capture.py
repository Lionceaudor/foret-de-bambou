"""Captures d'écran de contrôle (Galaxy S21 simulé) + génération des icônes PNG.
Usage : uv run --with playwright python tools/capture.py [url] [dossier_sortie]"""
import sys, asyncio, pathlib
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8765/'
OUT = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else '/tmp/fb-shots')
OUT.mkdir(parents=True, exist_ok=True)
ROOT = pathlib.Path(__file__).resolve().parent.parent

async def icons(browser):
    svg = (ROOT / 'icons/icon.svg').read_text()
    for size, name, pad in [(192, 'icon-192.png', 0), (512, 'icon-512.png', 0), (512, 'icon-maskable-512.png', 60)]:
        pg = await browser.new_page(viewport={'width': size, 'height': size})
        inner = size - 2 * pad
        await pg.set_content(f'<body style="margin:0;background:#9bd88f;display:grid;place-items:center;height:100vh">'
                             f'<div style="width:{inner}px;height:{inner}px">{svg.replace("<svg ", f"<svg width={inner} height={inner} ", 1)}</div></body>')
        await pg.screenshot(path=str(ROOT / 'icons' / name), omit_background=False)
        await pg.close()

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        await icons(b)
        ctx = await b.new_context(viewport={'width': 360, 'height': 800}, device_scale_factor=2, is_mobile=True, has_touch=True, locale='fr-FR')
        pg = await ctx.new_page()
        errors = []
        pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errors.append(str(e)))
        shot = lambda n: pg.screenshot(path=str(OUT / f'{n}.png'))

        await pg.goto(URL); await pg.wait_for_timeout(600)
        await shot('01-bienvenue')
        await pg.fill('#name', 'Léa'); await pg.click('[data-a="🦊"]'); await pg.click('[data-c="CE2"]')
        await pg.click('button[type=submit]'); await pg.wait_for_timeout(1500)
        await shot('02-accueil')
        await pg.click('[data-world="heure"]'); await pg.wait_for_timeout(900)
        await shot('03-carte')
        await pg.click('[data-level="heure-1"]', force=True); await pg.wait_for_timeout(600)
        await shot('04-lecon')
        await pg.click('[data-play]'); await pg.wait_for_timeout(600)

        # Joue la manche : se trompe exprès une fois sur une question « lire », une fois sur « placer »
        wrong_read = wrong_set = False
        for i in range(14):
            if await pg.locator('.end').count(): break
            if await pg.locator('.option').count():
                if not wrong_read:
                    bad = await pg.evaluate("""() => {
                      const bubble = document.querySelector('[data-bubble]');
                      return [...document.querySelectorAll('.option')].findIndex(b => true) }""")
                    # trouve une mauvaise option en lisant l'heure affichée par l'horloge
                    texts = await pg.locator('.option').all_inner_texts()
                    await shot(f'05-question-lire')
                    # clique la 1re option ; si elle est juste on clique la suivante pour l'erreur
                    for t in range(4):
                        btn = pg.locator('.option').nth(t)
                        if await btn.is_enabled():
                            await btn.click(); await pg.wait_for_timeout(500)
                            if await pg.locator('.option.is-bad').count():
                                wrong_read = True; await shot('06-erreur-indice'); break
                            else: break
                # répond juste : essaie chaque option jusqu'au vert
                for t in range(4):
                    if await pg.locator('.sheet.is-open').count(): break
                    btn = pg.locator('.option').nth(t)
                    if await btn.is_enabled():
                        await btn.click(); await pg.wait_for_timeout(400)
            else:
                if not wrong_set:
                    await shot('07-question-placer')
                    await pg.click('[data-check]'); await pg.wait_for_timeout(400)
                    wrong_set = True; await shot('08-placer-indice'); await pg.wait_for_timeout(10)
                # résout en lisant la cible depuis le JS : place les aiguilles par glisser
                box = await pg.locator('.clock__svg').bounding_box()
                cx, cy = box['x'] + box['width']/2, box['y'] + box['height']/2
                h, mi = map(int, (await pg.locator('[data-stage]').get_attribute('data-target')).split(':'))
                import math
                R = box['width']/2
                async def tap(angle, r):
                    await pg.mouse.move(cx + math.sin(math.radians(angle))*R*r, cy - math.cos(math.radians(angle))*R*r)
                    await pg.mouse.down(); await pg.mouse.up()
                await tap(mi * 6, 0.75)
                await tap((h % 12) * 30, 0.3)
                await pg.click('[data-check]'); await pg.wait_for_timeout(400)
                if not await pg.locator('.sheet--good.is-open').count():
                    await pg.click('[data-check]'); await pg.wait_for_timeout(400)
            if await pg.locator('.sheet.is-open').count():
                if i == 2: await shot("09-bravo")
                await pg.locator('.sheet.is-open .btn').last.click(); await pg.wait_for_timeout(450)
        await pg.wait_for_timeout(2500)
        await shot('10-fin')
        for _ in range(4):
            if await pg.locator('.modal [data-close]').count():
                await shot('11-badge'); await pg.locator('.modal [data-close]').first.click(); await pg.wait_for_timeout(400)
        await pg.goto(URL + '#/garde-robe'); await pg.wait_for_timeout(500); await shot('12-garde-robe')
        await pg.goto(URL + '#/monde/heure'); await pg.wait_for_timeout(900); await shot('13-carte-apres')
        await pg.goto(URL + '#/lecon/heure-4'); await pg.wait_for_timeout(500); await shot('14-lecon-minutes')
        await pg.goto(URL + '#/jeu/heure-6'); await pg.wait_for_timeout(500); await shot('15-jeu-apres-midi')
        print('ERREURS:', errors or 'aucune')
        await b.close()

asyncio.run(main())
