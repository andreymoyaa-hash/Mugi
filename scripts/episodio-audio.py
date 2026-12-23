"""Graba las voces del episodio y arma la pista completa (voces + ambiente).

Voces: VOICEVOX (gratis, exige crédito; ver docs/DECISIONES.md). Necesita el motor corriendo en
127.0.0.1:50021 (imagen oficial voicevox/voicevox_engine:cpu-latest), numpy y ffmpeg.
Uso: python3 scripts/episodio-audio.py
Escribe public/assets/mugi/episodios/e1.mp3 y lib/e1-voz.ts (tiempos de cada sonido, para la boca).
"""
import io, json, subprocess, urllib.parse, urllib.request, wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SR = 24000
HTTP = urllib.request.build_opener(urllib.request.ProxyHandler({}))
MUGI, MUGI_FELIZ, SUMI = 12, 32, 2  # 白上虎太郎 (ふつう, わーい) y 四国めたん (ノーマル)

# id, quién, estilo, texto, velocidad, entonación, silencio antes (s)
LINES = [
    ('l1', 's', SUMI, 'ムギさん、こんばんは。', .92, 1.1, 3.3),
    ('l2', 'm', MUGI_FELIZ, 'あ、スミさん！こんばんは！', .92, 1.0, .35),
    ('l3', 's', SUMI, 'どこに行きますか？', .9, 1.1, .7),
    ('l4', 'm', MUGI, '東京に行きます！', .92, 1.25, .45),
    ('l5', 's', SUMI, 'え？この電車は、京都に行きますよ。', .95, 1.15, .7),
    ('l6', 'm', MUGI, 'えっ！京都！？', .95, 1.45, .4),
    ('l7', 'm', MUGI, '東京ゆきは、何番線ですか？', .92, 1.2, 1.0),
    ('l8', 's', SUMI, '三番線です。', .88, 1.1, .6),
    ('l9', 'm', MUGI, '三番線！ありがとうございます！', .98, 1.25, .5),
    ('l10', 's', SUMI, 'あ、ムギさん！右ですよ、右！', .98, 1.25, 1.1),
    ('l11', 'm', MUGI_FELIZ, '右！ありがとう！', .95, 1.0, 1.1),
    ('l12', 's', SUMI, 'いってらっしゃい。', .92, 1.1, 1.3),
]
TAIL = 3.0


def post(path, query, body=None):
    data = b'' if body is None else json.dumps(body).encode()
    req = urllib.request.Request(f'http://127.0.0.1:50021{path}?{urllib.parse.urlencode(query)}', data=data,
                                 headers={'Content-Type': 'application/json'}, method='POST')
    return HTTP.open(req).read()


def say(style, text, speed, tone):
    q = json.loads(post('/audio_query', {'text': text, 'speaker': style}))
    q.update(speedScale=speed, intonationScale=tone, prePhonemeLength=.05, postPhonemeLength=.08, outputSamplingRate=SR)
    raw = wave.open(io.BytesIO(post('/synthesis', {'speaker': style}, q)))
    pcm = np.frombuffer(raw.readframes(raw.getnframes()), np.int16) / 32768
    t, sounds = .05 / speed, []
    for phrase in q['accent_phrases']:
        for m in phrase['moras'] + ([phrase['pause_mora']] if phrase['pause_mora'] else []):
            c, v = (m['consonant_length'] or 0) / speed, m['vowel_length'] / speed
            sounds.append([round(t, 3), round(c, 3), round(v, 3), m['consonant'] or '', m['vowel']])
            t += c + v
    return pcm, sounds


def smooth(x, n):
    k = np.ones(n) / n
    return np.convolve(np.convolve(x, k, 'same'), k, 'same')


def bell(f, dur, vol):
    t = np.arange(int(dur * SR)) / SR
    return vol * np.exp(-t * 4.5) * np.minimum(1, t * 200) * (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .12 * np.sin(6 * np.pi * f * t))


takes, t = [], 0
for id_, who, style, text, speed, tone, gap in LINES:
    pcm, sounds = say(style, text, speed, tone)
    pcm = pcm * (.11 / np.sqrt(np.mean(pcm[np.abs(pcm) > .02] ** 2)))  # misma fuerza en todas las frases
    t += gap
    takes.append((id_, who, t, pcm, sounds))
    t += len(pcm) / SR
end = t + TAIL
start = {x[0]: x[2] for x in takes}
stop = {x[0]: x[2] + len(x[3]) / SR for x in takes}

N = int(end * SR)
mix = np.zeros(N)


def put(x, at, vol=1.0):
    i = int(at * SR)
    x = x[:max(0, N - i)]
    mix[i:i + len(x)] += x * vol


rng = np.random.default_rng(3)
noise = rng.standard_normal(N)
rumble = smooth(noise, 60)
rumble /= np.abs(rumble).max()
tt = np.arange(N) / SR
# Tren: entra y frena (0–2.6 s), queda en silencio y arranca con la despedida.
go = start['l12'] + .5
env = np.interp(tt, [0, .3, 1.6, 2.7, go, go + 1.4, end], [.05, .13, .10, .012, .012, .10, .05])
mix += rumble * env
for k, x in enumerate([.25, .5, .85, 1.3, 1.9]):
    put(smooth(rng.standard_normal(1800), 14) * np.exp(-np.arange(1800) / 350), x, .10)
for k in range(7):
    put(smooth(rng.standard_normal(1800), 14) * np.exp(-np.arange(1800) / 350), go + .7 + k * max(.16, .42 - k * .05), .08)
# Melodía de andén, propia: cinco notas.
for k, f in enumerate([587.33, 739.99, 880, 739.99, 1174.66]):
    put(bell(f, .9, .05), .35 + k * .24)
# Pasos de Mugi.
def steps(a, b, every, vol):
    s = a
    while s < b:
        put(np.sin(2 * np.pi * 150 * np.arange(1100) / SR) * np.exp(-np.arange(1100) / 160), s, vol)
        s += every
steps(1.5, 2.75, .19, .07)
steps(stop['l9'] + .1, stop['l9'] + .95, .13, .08)
steps(start['l11'] - .75, stop['l11'] + .6, .13, .07)
for id_, who, at, pcm, _ in takes:
    put(pcm, at)
fade = np.interp(tt, [0, .05, end - .9, end], [0, 1, 1, 0])
mix = np.tanh(mix * fade * 1.15) * .92

wav = io.BytesIO()
with wave.open(wav, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '80k', str(ROOT / 'public/assets/mugi/episodios/e1.mp3')], input=wav.getvalue(), check=True)

rows = ',\n'.join(f"  {id_}: {{ at: {at:.3f}, end: {stop[id_]:.3f}, sounds: {json.dumps(s, separators=(',', ':'))} }}" for id_, _, at, _, s in takes)
(ROOT / 'lib/e1-voz.ts').write_text(f'''/* Generado por scripts/episodio-audio.py: no editar a mano.
 * Cada sonido es [inicio dentro de la frase, duración de la consonante, duración de la vocal, consonante, vocal]. */
export type Sound = [at: number, c: number, v: number, consonant: string, vowel: string];
export interface Take {{ at: number; end: number; sounds: Sound[] }}
export const E1_DURATION = {end:.3f};
export const E1_VOICE = {{
{rows},
}} satisfies Record<string, Take>;
''')
print('duración', round(end, 2), {k: round(v, 2) for k, v in start.items()}, 'pico', round(float(np.abs(mix).max()), 2))
