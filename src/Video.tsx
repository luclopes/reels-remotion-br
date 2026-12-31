import { Video as Imagem } from '@remotion/media';
import { fitTextOnNLines, measureText } from '@remotion/layout-utils';
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { FAMILIA } from './fonte.ts';
import { fraseEm, type Frase } from './frases.ts';
import { equilibrar } from './linhas.ts';
import { LARGURA_UTIL, MARGEM } from './medidas.ts';
import { corDaLetra, type Reel } from './reel.ts';

const FUNDO = '#1b1a18';
const FUNDO_DA_LEGENDA = '#0f0f0f';

/** `frases` é preenchido no Root, a partir do arquivo de legenda. */
export type Props = Reel & { frases: Frase[] };

type Medida = { peso: number; linhas: number; maior: number; largura: number };

/** Acha o maior tamanho que cabe e devolve as linhas já equilibradas. */
function ajustar(text: string, { peso, linhas, maior, largura }: Medida) {
  const letra = { fontFamily: FAMILIA, fontWeight: peso, validateFontIsLoaded: true };
  const cabe = fitTextOnNLines({ ...letra, text, maxLines: linhas, maxBoxWidth: largura, maxFontSize: maior });
  return { fontSize: cabe.fontSize, linhas: equilibrar(text, cabe.lines.length, (t) => measureText({ ...letra, text: t, fontSize: cabe.fontSize }).width) };
}

function Linhas({ linhas }: { linhas: string[] }) {
  return linhas.map((l, i) => <div key={i} style={{ whiteSpace: 'nowrap' }}>{l}</div>);
}

function Titulo({ titulo, assinatura, cor }: Pick<Reel, 'titulo' | 'assinatura' | 'cor'>) {
  const recuo = 34;
  const { fontSize, linhas } = ajustar(titulo, { peso: 700, linhas: 3, maior: 104, largura: LARGURA_UTIL - 2 * recuo });
  return (
    <div style={{ position: 'absolute', top: MARGEM.cima, left: MARGEM.lado, padding: `20px ${recuo}px 26px`, backgroundColor: cor, color: corDaLetra(cor), borderRadius: 10 }}>
      <div style={{ fontWeight: 700, fontSize, lineHeight: 1.04 }}><Linhas linhas={linhas} /></div>
      {assinatura ? <div style={{ fontWeight: 600, fontSize: 38, lineHeight: 1.2, marginTop: 12 }}>{assinatura}</div> : null}
    </div>
  );
}

function Legenda({ texto }: { texto: string }) {
  const recuo = 28;
  const { fontSize, linhas } = ajustar(texto, { peso: 600, linhas: 2, maior: 74, largura: LARGURA_UTIL - 2 * recuo });
  return (
    <div style={{ position: 'absolute', bottom: MARGEM.baixo, left: MARGEM.lado, width: LARGURA_UTIL, display: 'flex', justifyContent: 'center' }}>
      <div style={{ padding: `14px ${recuo}px 20px`, backgroundColor: FUNDO_DA_LEGENDA, color: '#fff', borderRadius: 10, fontWeight: 600, fontSize, lineHeight: 1.14, textAlign: 'center' }}>
        <Linhas linhas={linhas} />
      </div>
    </div>
  );
}

export function Video({ titulo, assinatura, video, cor, enquadramento, frases }: Props) {
  const { fps } = useVideoConfig();
  const frase = fraseEm(frases, (useCurrentFrame() / fps) * 1000);
  return (
    <AbsoluteFill style={{ backgroundColor: FUNDO, fontFamily: FAMILIA }}>
      {video ? <Imagem src={staticFile(video)} objectFit={enquadramento === 'cobrir' ? 'cover' : 'contain'} style={{ position: 'absolute', width: '100%', height: '100%' }} /> : null}
      <Titulo titulo={titulo} assinatura={assinatura} cor={cor} />
      {frase ? <Legenda texto={frase.texto} /> : null}
    </AbsoluteFill>
  );
}
