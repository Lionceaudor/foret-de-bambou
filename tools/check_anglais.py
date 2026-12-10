"""Génère 300 manches par niveau d'anglais et vérifie les questions (réponses distinctes, une seule juste, et c'est la bonne).
Usage : uv run --with playwright python tools/check_anglais.py  (serveur local lancé sur le port 8765)"""
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page()
        await pg.goto('http://127.0.0.1:8765/')
        r = await pg.evaluate("""async () => {
          const { LEVELS } = await import('./js/anglais/levels.js');
          const { makeRound } = await import('./js/anglais/game.js');
          const pb = []; let n = 0;
          for (const l of LEVELS.filter(l => l.game === 'quiz')) for (let k = 0; k < 300; k++) for (const q of makeRound(l)) {
            n++;
            const keys = q.options.map(o => o.key);
            if (new Set(keys).size !== keys.length || q.options.filter(o => o.correct).length !== 1 || !q.options.find(o => o.correct && o.key === q.answer))
              pb.push([l.id, JSON.stringify(q.options.map(o => o.key))]);
          }
          return [n + ' questions testées', pb.length + ' problèmes', ...pb.slice(0, 5)];
        }""")
        print(r); await b.close()
asyncio.run(main())
