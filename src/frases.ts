// Do arquivo .srt às frases que aparecem na tela. Não usa React: dá para testar sem navegador.
import { parseSrt } from '@remotion/captions';
import { Engano } from './reel.ts';

export type Frase = { texto: string; deMs: number; ateMs: number };

/** O que cabe em 2 linhas com letra grande. Fala mais comprida que isso vira duas ou mais frases. */
export const MAIOR_FRASE = 56;
/** Buraco menor que isso entre duas frases é fechado, para a legenda não piscar. */
const PISCADA_MS = 250;

/** Corta uma fala comprida: primeiro onde a frase acaba, depois na vírgula, e só então no espaço mais perto do meio. */
export function cortar(texto: string, limite = MAIOR_FRASE): string[] {
  if (texto.length <= limite) return [texto];
  const meio = texto.length / 2;
  for (const sinal of [/[.!?…]["”)]?\s+/g, /[,;:]\s+/g, /\s+/g]) {
    const pontos = [...texto.matchAll(sinal)].map((m) => m.index + m[0].length);
    // Um pedaço de menos de 12 letras ficaria sozinho na tela; só o espaço, o último recurso, aceita.
    const bons = pontos.filter((p) => sinal.source === '\\s+' || (p >= 12 && texto.length - p >= 12));
    if (!bons.length) continue;
    const corte = bons.reduce((a, b) => (Math.abs(b - meio) < Math.abs(a - meio) ? b : a));
    return [...cortar(texto.slice(0, corte).trim(), limite), ...cortar(texto.slice(corte).trim(), limite)];
  }
  return [texto];
}

/** Lê o .srt e devolve as frases em ordem. O tempo de uma fala cortada é dividido pelo tamanho de cada pedaço. */
export function lerFrases(srt: string): Frase[] {
  let falas;
  try {
    falas = parseSrt({ input: srt, strict: true }).captions;
  } catch (erro) {
    const linha = /line (\d+)/.exec(String(erro))?.[1];
    throw new Engano(
      linha
        ? `A legenda tem um erro perto da linha ${linha}. Cada fala é assim: o número, na linha de baixo o tempo (00:00:01,000 --> 00:00:03,500), depois o texto e uma linha vazia.`
        : 'A legenda está vazia ou não é um arquivo .srt.',
    );
  }

  const frases: Frase[] = [];
  falas.forEach((fala, i) => {
    const texto = fala.text.replace(/<[^>]+>|\{\\[^}]+\}/g, '').replace(/\s+/g, ' ').trim();
    if (!texto) return;
    const anterior = falas[i - 1];
    if (anterior && fala.startMs < anterior.startMs) throw new Engano(`A fala ${i + 1} da legenda começa antes da fala ${i}. Coloque na ordem.`);
    if (fala.endMs <= fala.startMs) throw new Engano(`A fala ${i + 1} da legenda termina na mesma hora em que começa.`);
    const pedacos = cortar(texto);
    const letras = pedacos.reduce((n, p) => n + p.length, 0);
    let deMs = fala.startMs;
    pedacos.forEach((pedaco, n) => {
      const ateMs = n === pedacos.length - 1 ? fala.endMs : deMs + Math.round(((fala.endMs - fala.startMs) * pedaco.length) / letras);
      frases.push({ texto: pedaco, deMs, ateMs });
      deMs = ateMs;
    });
  });
  if (!frases.length) throw new Engano('A legenda não tem nenhum texto.');

  return frases.map((f, i) => {
    const proxima = frases[i + 1];
    return proxima && proxima.deMs - f.ateMs < PISCADA_MS ? { ...f, ateMs: proxima.deMs } : f;
  });
}

export function fraseEm(frases: Frase[], ms: number): Frase | undefined {
  return frases.find((f) => f.deMs <= ms && ms < f.ateMs);
}
