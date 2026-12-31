// O que vai no reel.json, e a conferência dele. As mensagens dizem o que fazer.

export type Reel = {
  /** Fica parado no alto o vídeo inteiro. */
  titulo: string;
  /** Linha pequena embaixo do título, como o @ do perfil. */
  assinatura: string;
  /** Arquivo em public/. Vazio: fundo liso, com a duração da legenda. */
  video: string;
  /** Arquivo .srt em public/. */
  legenda: string;
  /** Cor do quadro do título, em #rrggbb. A letra fica preta ou branca, a que der para ler. */
  cor: string;
  /** cobrir: enche a tela e corta as sobras. inteiro: mostra o vídeo todo, com fundo liso em volta. */
  enquadramento: 'cobrir' | 'inteiro';
};

const PADRAO: Reel = { titulo: '', assinatura: '', video: '', legenda: '', cor: '#ffd23f', enquadramento: 'cobrir' };
const MAIOR_TITULO = 80;

export class Engano extends Error {}

/** Confere o conteúdo do reel.json e completa o que falta. Junta todos os enganos numa mensagem só. */
export function lerReel(dado: unknown): Reel {
  if (typeof dado !== 'object' || dado === null || Array.isArray(dado)) throw new Engano('O reel.json precisa ser um objeto: { "titulo": "...", "legenda": "..." }');
  const enganos: string[] = [];
  for (const [campo, valor] of Object.entries(dado)) {
    if (!Object.hasOwn(PADRAO, campo)) enganos.push(`não conheço o campo "${campo}". Os que existem: ${Object.keys(PADRAO).join(', ')}.`);
    else if (typeof valor !== 'string') enganos.push(`"${campo}" precisa ser um texto entre aspas.`);
  }
  if (enganos.length) throw new Engano(enganos.join('\n'));

  const reel = { ...PADRAO, ...dado } as Reel;
  reel.titulo = reel.titulo.trim();
  reel.assinatura = reel.assinatura.trim();
  if (!reel.titulo) enganos.push('falta o "titulo".');
  if (reel.titulo.length > MAIOR_TITULO) enganos.push(`o título tem ${reel.titulo.length} letras. Até ${MAIOR_TITULO} ele cabe em 3 linhas e dá para ler.`);
  if (reel.assinatura.length > 40) enganos.push(`a assinatura tem ${reel.assinatura.length} letras. Use até 40.`);
  if (!reel.legenda) enganos.push('falta a "legenda": o nome do arquivo .srt que está na pasta public.');
  else if (!/\.srt$/i.test(reel.legenda)) enganos.push(`a legenda "${reel.legenda}" precisa ser um arquivo .srt.`);
  if (!/^#[0-9a-f]{6}$/i.test(reel.cor)) enganos.push(`a cor "${reel.cor}" precisa estar assim: #ffd23f.`);
  if (reel.enquadramento !== 'cobrir' && reel.enquadramento !== 'inteiro') enganos.push(`o enquadramento "${reel.enquadramento}" não existe. Use cobrir ou inteiro.`);
  for (const campo of ['video', 'legenda'] as const) {
    if (/^([a-z]+:|[\\/])/i.test(reel[campo]) || reel[campo].split(/[\\/]/).includes('..')) enganos.push(`"${campo}" é só o nome do arquivo dentro da pasta public, sem endereço nem "..".`);
  }
  if (enganos.length) throw new Engano(enganos.join('\n'));
  return reel;
}

function luz(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(a: string, b: string): number {
  const [clara, escura] = [luz(a), luz(b)].sort((x, y) => y - x);
  return (clara + 0.05) / (escura + 0.05);
}

/** A cor da letra sobre `fundo`: a de maior contraste entre a quase preta e a branca. */
export function corDaLetra(fundo: string): string {
  return contraste(fundo, '#141414') >= contraste(fundo, '#ffffff') ? '#141414' : '#ffffff';
}
