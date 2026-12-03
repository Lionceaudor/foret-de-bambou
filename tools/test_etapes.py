"""Joue automatiquement les étapes 7, 8 et 9 (Galaxy S21 simulé) et prend des captures.
Usage : uv run --with playwright python tools/test_etapes.py [url] [dossier]"""
import sys, asyncio, pathlib, math, json
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8765/'
OUT = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else '/tmp/fb-shots2'); OUT.mkdir(parents=True, exist_ok=True)

STATE = {"version": 1, "currentId": "t", "muted": True, "profiles": [{
    "id": "t", "name": "Léa", "avatar": "🦊", "coins": 90, "badges": [], "owned": ["feuille", "noeud"], "wearing": "noeud",
    "levels": {f"heure-{i}": {"stars": 3, "plays": 1} for i in range(1, 7)},
    "stats": {"correct": 0, "wrong": 0, "recovered": 0, "videos": 0, "rounds": 0, "perfect": 0, "seconds": 0}, "createdAt": 0}]}

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 360, 'height': 800}, device_scale_factor=2, is_mobile=True, has_touch=True, locale='fr-FR')
        pg = await ctx.new_page()
        errors = []
        pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errors.append(str(e)))
        shot = lambda n: pg.screenshot(path=str(OUT / f'{n}.png'))
        await pg.goto(URL)
        await pg.evaluate(f"localStorage.setItem('foret-bambou-v1', {json.dumps(json.dumps(STATE))})")
        await pg.reload(); await pg.wait_for_timeout(300)
        await pg.goto(URL + '#/monde/heure'); await pg.wait_for_timeout(900)
        await pg.evaluate("window.scrollTo(0, document.body.scrollHeight)"); await pg.wait_for_timeout(300)
        await shot('20-carte-fin')

        # ---- Étape 7 : memory ----
        await pg.goto(URL + '#/lecon/heure-7'); await pg.wait_for_timeout(500); await shot('21-lecon-memory')
        await pg.goto(URL + '#/jeu/heure-7'); await pg.wait_for_timeout(500)
        for board in range(2):
            cards = pg.locator('.mcard')
            pairs = [await cards.nth(i).get_attribute('data-pair') for i in range(await cards.count())]
            if board == 0:  # une erreur volontaire
                j = next(i for i in range(1, len(pairs)) if pairs[i] != pairs[0])
                await cards.nth(0).click(force=True); await cards.nth(j).click(force=True); await pg.wait_for_timeout(500)
                await shot('22-memory-erreur'); await pg.wait_for_timeout(1200)
            done = set()
            for i, pr in enumerate(pairs):
                if i in done: continue
                j = next(k for k in range(len(pairs)) if k != i and pairs[k] == pr)
                done |= {i, j}
                await cards.nth(i).click(force=True); await cards.nth(j).click(force=True); await pg.wait_for_timeout(450)
                if board == 0 and len(done) == 4: await shot('23-memory-paire')
            await pg.wait_for_timeout(300)
            await pg.locator('.sheet.is-open .btn').last.click(); await pg.wait_for_timeout(500)
        await pg.wait_for_timeout(2400); await shot('24-memory-fin')

        # ---- Étape 8 : journée de Mahana ----
        await pg.goto(URL + '#/jeu/heure-8'); await pg.wait_for_timeout(500)
        for board in range(4):
            cards = pg.locator('.ocard')
            ts = [int(await cards.nth(i).get_attribute('data-t')) for i in range(4)]
            order = sorted(range(4), key=lambda i: ts[i])
            if board in (0, 2):  # deux erreurs sur la 1re étape -> indice puis carte en surbrillance
                await cards.nth(order[3]).click(force=True); await pg.wait_for_timeout(300)
                if board == 0: await shot('25-ordre-indice')
                await cards.nth(order[2]).click(force=True); await pg.wait_for_timeout(300)
                await shot(f'26-ordre-surbrillance-{board}')
            for k, i in enumerate(order):
                await cards.nth(i).click(force=True); await pg.wait_for_timeout(250)
                if board == 2 and k == 1: await shot('27-ordre-horloges')
            await pg.wait_for_timeout(300)
            await pg.locator('.sheet.is-open .btn').last.click(); await pg.wait_for_timeout(500)
        await pg.wait_for_timeout(2400); await shot('28-ordre-fin')

        # ---- Étape 9 : durées ----
        await pg.goto(URL + '#/lecon/heure-9'); await pg.wait_for_timeout(500)
        await pg.evaluate("window.scrollTo(0, 900)"); await pg.wait_for_timeout(300); await shot('29-lecon-durees')
        await pg.goto(URL + '#/jeu/heure-9'); await pg.wait_for_timeout(500)
        seen = set()
        for step in range(16):
            if await pg.locator('.end').count(): break
            kind = 'set' if await pg.locator('[data-check]').count() else 'two' if await pg.locator('.two-clocks').count() else 'conv' if await pg.locator('.big-card').count() else 'end'
            if kind not in seen:
                seen.add(kind); await shot(f'30-durees-{kind}')
            if kind == 'set':
                if 'set-err' not in seen:
                    seen.add('set-err'); await pg.click('[data-check]'); await pg.wait_for_timeout(400); await shot('31-durees-set-indice')
                h, mi = map(int, (await pg.locator('[data-stage]').get_attribute('data-target')).split(':'))
                box = await pg.locator('.clock__svg').bounding_box()
                cx, cy, R = box['x'] + box['width']/2, box['y'] + box['height']/2, box['width']/2
                async def tap(angle, r):
                    await pg.mouse.move(cx + math.sin(math.radians(angle))*R*r, cy - math.cos(math.radians(angle))*R*r)
                    await pg.mouse.down(); await pg.mouse.up()
                await tap(mi * 6, 0.75); await tap((h % 12) * 30, 0.3)
                await pg.click('[data-check]'); await pg.wait_for_timeout(400)
                if not await pg.locator('.sheet.is-open').count():
                    await pg.click('[data-check]'); await pg.wait_for_timeout(400)
            else:
                for t in range(4):
                    if await pg.locator('.sheet.is-open').count(): break
                    btn = pg.locator('.option').nth(t)
                    if await btn.is_enabled():
                        await btn.click(); await pg.wait_for_timeout(350)
                        if kind == 'end' and 'end-err' not in seen and await pg.locator('.option.is-bad').count():
                            seen.add('end-err'); await shot('32-durees-indice')
            await pg.locator('.sheet.is-open .btn').last.click(); await pg.wait_for_timeout(450)
        await pg.wait_for_timeout(2400); await shot('33-durees-fin')

        # ---- Contrôle de 300 manches de durées ----
        r = await pg.evaluate("""async () => {
          const { makeDurRound } = await import('./js/heure/durees.js');
          let n = 0, bad = [];
          for (let k = 0; k < 300; k++) for (const q of makeDurRound()) {
            n++;
            if (q.options) {
              const t = new Set(q.options.map(o => o.text));
              if (t.size !== 4 || q.options.filter(o => o.correct).length !== 1) bad.push(q.goal + ' :: ' + q.options.map(o => o.text).join(' | '));
            }
            if (q.type === 'set' && (q.m % 5 || q.h < 1 || q.h > 12)) bad.push('set ' + JSON.stringify(q));
          }
          return [n, bad.length, bad.slice(0, 4)];
        }""")
        print('DURÉES', r)
        print('ERREURS:', errors or 'aucune')
        await b.close()

asyncio.run(main())
