"""Génère 300 manches par niveau et vérifie les questions (4 réponses distinctes, une seule juste, minutes du niveau).
Usage : uv run --with playwright python tools/check_questions.py  (serveur local lancé sur le port 8765)"""
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page()
        await pg.goto('http://127.0.0.1:8765/')
        r = await pg.evaluate("""async () => {
          const { LEVELS, makeRound } = await import('./js/heure/levels.js');
          const pb = []; let n = 0;
          for (const l of LEVELS.filter(l => l.types || l.make)) for (let k = 0; k < 300; k++) for (const q of makeRound(l)) {
            n++;
            if (q.options) {
              const t = new Set(q.options.map(o => o.text));
              if (t.size !== 4 || q.options.filter(o => o.correct).length !== 1) pb.push([l.id, JSON.stringify(q)]);
              if (l.okM && q.options.some(o => !l.okM(o.m))) pb.push([l.id, 'minutes hors niveau', q.options.map(o=>o.text).join(' | ')]);
            }
          }
          return [n + ' questions testées', pb.length + ' problèmes', ...pb.slice(0, 5)];
        }""")
        print(r); await b.close()
asyncio.run(main())
