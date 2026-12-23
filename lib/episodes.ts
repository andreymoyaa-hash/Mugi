/* Caricaturas para afinar el oído: guion, preguntas y tiempos. La animación vive en lib/toon.ts.
 * jp admite furigana: 駅{えき}. Las voces están grabadas (scripts/episodio-audio.py). */
import { E1_DURATION, E1_VOICE, type Take } from './e1-voz.ts';

export type Who = 'mugi' | 'sumi';
export interface Line extends Take { id: string; who: Who; jp: string; ro: string; es: string }
export interface EpisodeQuestion {
  prompt: string;
  /** Primera y última frase que suenan. */
  from: string; to: string;
  opts: { t: string; ok?: boolean; fb: string }[];
  jp?: boolean;
}
export interface Episode { id: string; title: string; es: string; about: string; audio: string; duration: number; lines: Line[]; questions: EpisodeQuestion[] }

const line = (id: keyof typeof E1_VOICE, who: Who, jp: string, ro: string, es: string): Line => ({ id, who, jp, ro, es, ...(E1_VOICE[id] as Take) });

export const EPISODES: Episode[] = [{
  id: 'e1', title: '電車{でんしゃ}はどこ？', es: '¿Dónde está mi tren?', audio: '/assets/mugi/episodios/e1.mp3', duration: E1_DURATION,
  about: 'Mugi llega corriendo a la estación y se encuentra con Sumi.',
  lines: [
    line('l1', 'sumi', 'ムギさん、こんばんは。', 'Mugi-san, konbanwa.', 'Buenas noches, Mugi.'),
    line('l2', 'mugi', 'あ、スミさん！こんばんは！', 'A, Sumi-san! Konbanwa!', '¡Ah, Sumi! ¡Buenas noches!'),
    line('l3', 'sumi', 'どこに行{い}きますか？', 'Doko ni ikimasu ka?', '¿A dónde vas?'),
    line('l4', 'mugi', '東京{とうきょう}に行{い}きます！', 'Tōkyō ni ikimasu!', '¡Voy a Tokio!'),
    line('l5', 'sumi', 'え？この電車{でんしゃ}は、京都{きょうと}に行{い}きますよ。', 'E? Kono densha wa, Kyōto ni ikimasu yo.', '¿Eh? Este tren va a Kioto.'),
    line('l6', 'mugi', 'えっ！京都{きょうと}！？', 'E! Kyōto!?', '¡¿Qué?! ¡¿A Kioto?!'),
    line('l7', 'mugi', '東京行{とうきょうゆ}きは、何番線{なんばんせん}ですか？', 'Tōkyō-yuki wa, nanbansen desu ka?', '¿De qué andén sale el tren a Tokio?'),
    line('l8', 'sumi', '三番線{さんばんせん}です。', 'Sanbansen desu.', 'En el andén 3.'),
    line('l9', 'mugi', '三番線{さんばんせん}！ありがとうございます！', 'Sanbansen! Arigatō gozaimasu!', '¡El andén 3! ¡Muchas gracias!'),
    line('l10', 'sumi', 'あ、ムギさん！右{みぎ}ですよ、右{みぎ}！', 'A, Mugi-san! Migi desu yo, migi!', '¡Ah, Mugi! ¡Es a la derecha, a la derecha!'),
    line('l11', 'mugi', '右{みぎ}！ありがとう！', 'Migi! Arigatō!', '¡A la derecha! ¡Gracias!'),
    line('l12', 'sumi', 'いってらっしゃい。', 'Itterasshai.', '¡Que te vaya bien!'),
  ],
  questions: [
    { prompt: '¿A dónde quiere ir Mugi?', from: 'l3', to: 'l4', opts: [
      { t: 'A Tokio', ok: true, fb: '東京に行きます: «voy a Tokio». に marca el destino.' },
      { t: 'A Kioto', fb: 'Kioto es きょうと, más corto. Mugi dijo とうきょう: Tokio.' },
      { t: 'A su casa', fb: 'Casa sería うち o いえ. Mugi dijo 東京に行きます: «voy a Tokio».' }] },
    { prompt: '¿Por qué se asusta Mugi?', from: 'l5', to: 'l6', opts: [
      { t: 'Ese tren va a otra ciudad', ok: true, fb: 'この電車は京都に行きますよ: «este tren va a Kioto». El よ del final avisa algo que Mugi no sabía.' },
      { t: 'El tren ya se fue', fb: 'Sumi dijo 行きます (va), no que se fue. El tren va a Kioto, no a Tokio.' },
      { t: 'Perdió el boleto', fb: 'Nadie habla de boletos. Sumi avisa que el tren va a Kioto.' }] },
    { prompt: '¿De qué andén sale el tren a Tokio?', from: 'l7', to: 'l8', opts: [
      { t: 'Andén 1', fb: 'El 1 sería いちばんせん. Sumi dijo さんばんせん: andén 3.' },
      { t: 'Andén 3', ok: true, fb: '三番線 (sanbansen): andén 3. 何番線 pregunta «¿qué andén?».' },
      { t: 'Andén 4', fb: 'El 4 sería よんばんせん. さん y よん suenan parecido: escuchá el comienzo.' }] },
    { prompt: '¿Qué le grita Sumi a Mugi?', from: 'l10', to: 'l11', opts: [
      { t: 'Que es a la derecha', ok: true, fb: '右 (migi) es derecha. Mugi había salido para el otro lado.' },
      { t: 'Que es a la izquierda', fb: 'Izquierda es ひだり, de tres sílabas. Sumi dijo みぎ: derecha.' },
      { t: 'Que espere un momento', fb: 'Eso sería ちょっと待って. Sumi dijo みぎですよ: «es a la derecha».' }] },
    { prompt: 'Elegí la frase exacta que oís', from: 'l7', to: 'l7', jp: true, opts: [
      { t: '東京行{とうきょうゆ}きは、何番線{なんばんせん}ですか', ok: true, fb: '東京行き es «con destino a Tokio». Cambiá la ciudad y te sirve en cualquier estación.' },
      { t: '東京行{とうきょうゆ}きは、何時{なんじ}ですか', fb: '何時 (nanji) pregunta la hora. Mugi preguntó 何番線: qué andén.' },
      { t: '京都行{きょうとゆ}きは、何番線{なんばんせん}ですか', fb: 'Casi: la pregunta es la misma, pero Mugi dijo とうきょう, no きょうと.' }] },
  ],
}];

export const episodeById = (id?: string) => EPISODES.find((e) => e.id === id);
/** Tramo de la pista donde suenan las frases de una pregunta. */
export function span(ep: Episode, from: string, to: string): [number, number] {
  const a = ep.lines.find((l) => l.id === from), b = ep.lines.find((l) => l.id === to);
  if (!a || !b) throw new Error('Frase desconocida: ' + from + '–' + to);
  return [Math.max(0, a.at - 0.15), b.end + 0.1];
}
export const lineAt = (ep: Episode, t: number) => ep.lines.find((l) => t >= l.at - 0.05 && t < l.end + 0.45);
