"""Enregistre la voix française du CP avec Pocket TTS (Kyutai, voix « Estelle ») : chaque phrase que le jeu peut dire
est découpée en morceaux (comme pieces() dans js/anglais/voice.js), chaque morceau devient un petit MP3 dans audio/fr/,
et audio/fr/clips.json dit quel fichier lire pour quel morceau. Les morceaux déjà enregistrés sont gardés.
Usage (serveur local lancé sur le port 8765, ffmpeg installé) :
  uv run --with pocket-tts --with playwright python tools/voix_fr.py cp-ma-comparer cp-fr-meme-son"""
import sys, json, asyncio, pathlib, subprocess, tempfile
from playwright.async_api import async_playwright

URL = 'http://127.0.0.1:8765/'
OUT = pathlib.Path(__file__).resolve().parent.parent / 'audio' / 'fr'
LEVELS = sys.argv[1:]

# Tout ce que le jeu peut dire dans ces niveaux (mêmes phrases que js/cp/game.js et js/shell.js), découpé en morceaux
COLLECT = r"""async (ids) => {
  const { LEVELS: MA } = await import('./js/cp/maths.js'); const { LEVELS: FR } = await import('./js/cp/francais.js');
  const { pieces } = await import('./js/anglais/voice.js');
  const { PRAISE, AGAIN } = await import('./js/shell.js');
  const texts = new Set(['Et maintenant ?', 'À toi !', 'On continue !',
    'Niveau terminé ! Incroyable ! Tu maîtrises ! 🏆', 'Niveau terminé ! Super travail ! Encore un petit effort pour la 3ᵉ étoile !',
    "Niveau terminé ! Bravo d'avoir persévéré jusqu'au bout ! Chaque essai t'aide à progresser 🌱"]);
  for (const l of [...MA, ...FR].filter((x) => ids.includes(x.id))) {
    texts.add(l.sayIntro || l.intro);
    for (let i = 0; i < 6000; i++) {
      const q = l.make();
      [q.say, q.short, q.audio, q.good.say, `Ce n'est pas grave. ${q.good.say}`].forEach((t) => t && texts.add(t));
      PRAISE.forEach((p) => texts.add(`${p} ${q.good.say}`));
      for (const o of q.options) {
        if (o.say) texts.add(o.say);
        const h = q.hint(o.key);
        if (h?.say) { texts.add(h.say); AGAIN.forEach((a) => texts.add(`${a} ${h.say}`)); }
      }
    }
  }
  const all = new Set();
  texts.forEach((t) => pieces(t).forEach((p) => all.add(p)));
  return [...all].sort();
}"""

async def collect():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page()
        await pg.goto(URL); await pg.wait_for_timeout(300)
        found = await pg.evaluate(COLLECT, LEVELS)
        await b.close()
        return found

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    index = OUT / 'clips.json'
    clips = json.loads(index.read_text()) if index.exists() else {}
    todo = [p for p in asyncio.run(collect()) if p not in clips]
    print(f'{len(clips)} morceaux déjà enregistrés, {len(todo)} à enregistrer')
    if not todo: return
    from pocket_tts import TTSModel
    import scipy.io.wavfile
    tts = TTSModel.load_model(language='french_24l')
    voice = tts.get_state_for_audio_prompt('estelle')
    n = max([int(f.split('/c')[-1][:-4]) for f in clips.values()] or [0])
    with tempfile.TemporaryDirectory() as tmp:
        for i, text in enumerate(todo, 1):
            n += 1
            wav, mp3 = f'{tmp}/c.wav', OUT / f'c{n:04d}.mp3'
            # un nombre ou un mot seul se dit mieux comme une petite phrase
            audio = tts.generate_audio(voice, text if len(text) > 3 or not text.isdigit() else f'{text}.')
            scipy.io.wavfile.write(wav, tts.sample_rate, audio.numpy())
            # on coupe les silences du début et de la fin : les morceaux s'enchaînent sans trou
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', wav, '-af',
                            'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.12',
                            '-ac', '1', '-b:a', '48k', str(mp3)], check=True)
            clips[text] = f'audio/fr/{mp3.name}'
            if i % 25 == 0 or i == len(todo):
                index.write_text(json.dumps(clips, ensure_ascii=False, indent=0, sort_keys=True))
                print(f'  {i}/{len(todo)}')

main()
