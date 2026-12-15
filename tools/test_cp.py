"""Parcours du niveau CP (Galaxy S21 simulé) : création d'un profil CP, accueil, une manche de chaque niveau
(avec une erreur volontaire), captures d'écran, voix française vérifiée, puis migration d'un ancien profil en CE2.
Usage : uv run --with playwright python tools/test_cp.py [url] [dossier]   (serveur local lancé sur le port 8765)"""
import sys, asyncio, pathlib, json
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8765/'
OUT = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else '/tmp/fb-cp'); OUT.mkdir(parents=True, exist_ok=True)

# Fausse synthèse vocale : on note ce qui est dit et dans quelle langue
SPY = """
window.__said = [];
class U { constructor(t) { this.text = t; this.lang = ''; } }
window.SpeechSynthesisUtterance = U;
Object.defineProperty(window, 'speechSynthesis', { value: {
  speak: (u) => window.__said.push([u.lang, u.text]), cancel() {}, getVoices: () => [
    { lang: 'fr-FR', name: 'Française' }, { lang: 'en-GB', name: 'English' }], addEventListener() {} } });
"""

OLD = {"version": 4, "currentId": "t", "muted": True, "voiceOff": False, "profiles": [{
    "id": "t", "name": "Léa", "avatar": "🦊", "coins": 90, "badges": [], "owned": ["feuille", "noir", "foret"],
    "wear": {"hat": "feuille", "eyes": None, "neck": None}, "fur": "noir", "decor": "foret", "amis": [], "friend": None, "days": [],
    "levels": {"heure-1": {"stars": 3, "plays": 1}},
    "stats": {"correct": 0, "wrong": 0, "recovered": 0, "videos": 0, "rounds": 0, "perfect": 0, "seconds": 0}, "createdAt": 0}]}

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 360, 'height': 800}, device_scale_factor=2, is_mobile=True, has_touch=True, locale='fr-FR')
        await ctx.add_init_script(SPY)
        pg = await ctx.new_page()
        errors, problems = [], []
        pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errors.append(str(e)))
        shot = lambda n: pg.screenshot(path=str(OUT / f'{n}.png'))

        # ---- Nouveau profil : la classe est obligatoire ----
        await pg.goto(URL); await pg.wait_for_timeout(500)
        await pg.fill('#name', 'Zoé'); await pg.click('[data-a="🐰"]')
        await pg.click('button[type=submit]'); await pg.wait_for_timeout(400)
        if await pg.locator('.worlds').count(): problems.append('profil créé sans classe')
        await shot('01-classe-obligatoire')
        await pg.click('[data-c="CP"]'); await pg.wait_for_timeout(200); await shot('02-classe-cp')
        await pg.click('button[type=submit]'); await pg.wait_for_timeout(1600)
        await shot('03-accueil-cp')
        ids = await pg.eval_on_selector_all('[data-world]', 'els => els.map(e => e.dataset.world)')
        if ids != ['maths-cp', 'francais-cp']: problems.append(f'mondes affichés au CP : {ids}')

        # ---- Une manche de chaque niveau ----
        levels = await pg.evaluate("""async () => {
          const { LEVELS: MA } = await import('./js/cp/maths.js'); const { LEVELS: FR } = await import('./js/cp/francais.js');
          return [...MA, ...FR].map(l => l.id); }""")
        for li, lid in enumerate(levels):
            await pg.goto(f'{URL}#/lecon/{lid}'); await pg.wait_for_timeout(450)
            if li in (0, 1, 4, 12, 14): await shot(f'10-lecon-{lid}')
            await pg.click('[data-play]'); await pg.wait_for_timeout(400)
            for qi in range(14):
                if await pg.locator('.end').count(): break
                said = await pg.evaluate('window.__said.slice(-1)[0]')
                if not said or said[0] != 'fr-FR': problems.append(f'{lid} : consigne pas lue en français ({said})')
                if qi == 0: await shot(f'20-{lid}-question')
                ans = await pg.get_attribute('[data-stage]', 'data-answer')
                opts = pg.locator('.option')
                keys = [await opts.nth(i).get_attribute('data-key') for i in range(await opts.count())]
                if qi == 1:  # erreur volontaire : indice ou réponse montrée
                    wrong = next(i for i, k in enumerate(keys) if k != ans)
                    await opts.nth(wrong).click(); await pg.wait_for_timeout(300)
                    if li in (1, 4, 13, 15): await shot(f'21-{lid}-erreur')
                if not await pg.locator('.sheet.is-open').count():
                    await opts.nth(keys.index(ans)).click(); await pg.wait_for_timeout(300)
                if qi == 0 and li in (0, 1, 2, 4, 8, 11, 12, 13, 14, 16, 18, 19, 20): await shot(f'22-{lid}-bravo')
                await pg.locator('.sheet.is-open .btn').last.click(); await pg.wait_for_timeout(450)
            await pg.wait_for_timeout(2200)
            if not await pg.locator('.end').count(): problems.append(f'{lid} : manche pas terminée')
            if li == 0: await shot('30-fin-de-manche')
            for _ in range(4):
                if await pg.locator('.modal [data-close]').count():
                    await pg.locator('.modal [data-close]').first.click(); await pg.wait_for_timeout(300)

        await pg.goto(URL + '#/monde/maths-cp'); await pg.wait_for_timeout(800); await shot('40-carte-maths')
        await pg.goto(URL + '#/monde/francais-cp'); await pg.wait_for_timeout(800); await shot('41-carte-francais')
        await pg.goto(URL + '#/badges'); await pg.wait_for_timeout(400); await shot('42-badges')
        await pg.goto(URL + '#/amis'); await pg.wait_for_timeout(400); await shot('43-amis')
        await pg.goto(URL + '#/modifier'); await pg.wait_for_timeout(400); await shot('44-modifier')
        await pg.goto(URL + '#/options'); await pg.wait_for_timeout(400); await shot('45-options')

        # ---- Un ancien profil (sauvegarde v4) passe en CE2 et garde ses mondes ----
        await pg.evaluate(f"localStorage.setItem('foret-bambou-v1', {json.dumps(json.dumps(OLD))})")
        await pg.goto(URL + '#/accueil'); await pg.reload(); await pg.wait_for_timeout(1500)
        st = await pg.evaluate("JSON.parse(localStorage.getItem('foret-bambou-v1'))")
        if st['version'] != 5 or st['profiles'][0].get('classe') != 'CE2': problems.append(f"migration : {st['version']} {st['profiles'][0].get('classe')}")
        ids = await pg.eval_on_selector_all('[data-world]', 'els => els.map(e => e.dataset.world)')
        if ids != ['heure', 'anglais']: problems.append(f'mondes affichés au CE2 : {ids}')
        await shot('50-accueil-ce2')
        # « Modifier » : passer en CP puis revenir en CE2
        await pg.goto(URL + '#/modifier'); await pg.wait_for_timeout(400)
        await pg.click('[data-c="CP"]'); await pg.click('button[type=submit]'); await pg.wait_for_timeout(400)
        await pg.goto(URL + '#/accueil'); await pg.wait_for_timeout(1200)
        ids = await pg.eval_on_selector_all('[data-world]', 'els => els.map(e => e.dataset.world)')
        if ids != ['maths-cp', 'francais-cp']: problems.append(f'après passage en CP : {ids}')
        await pg.goto(URL + '#/profils'); await pg.wait_for_timeout(400); await shot('51-profils')

        print('PROBLÈMES:', problems or 'aucun')
        print('ERREURS:', errors or 'aucune')
        await b.close()

asyncio.run(main())
