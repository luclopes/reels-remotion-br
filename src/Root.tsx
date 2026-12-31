import { ALL_FORMATS, Input, UrlSource } from 'mediabunny';
import { Composition, staticFile, type CalculateMetadataFunction } from 'remotion';
import exemplo from '../reel.json';
import { lerFrases } from './frases.ts';
import { ALTURA, FOLGA_MS, FPS, LARGURA, SOBRA_MS } from './medidas.ts';
import { Engano, lerReel } from './reel.ts';
import { Video, type Props } from './Video.tsx';

async function duracaoDoVideo(arquivo: string): Promise<number> {
  const entrada = new Input({ source: new UrlSource(staticFile(arquivo)), formats: ALL_FORMATS });
  try {
    return (await entrada.computeDuration()) * 1000;
  } finally {
    entrada.dispose();
  }
}

/** Lê a legenda e decide a duração: a do vídeo ou, sem vídeo, a da legenda com uma sobra. */
const preparar: CalculateMetadataFunction<Props> = async ({ props, abortSignal }) => {
  const { frases: _, ...dado } = props;
  const reel = lerReel(dado);
  const resposta = await fetch(staticFile(reel.legenda), { signal: abortSignal });
  if (!resposta.ok) throw new Engano(`Não achei a legenda "${reel.legenda}" na pasta public.`);
  const frases = lerFrases(await resposta.text());
  const fim = frases[frases.length - 1].ateMs;
  const duracao = reel.video ? await duracaoDoVideo(reel.video) : fim + SOBRA_MS;
  if (fim > duracao + FOLGA_MS) {
    throw new Engano(`A legenda vai até ${(fim / 1000).toFixed(1)} s, mas o vídeo acaba em ${(duracao / 1000).toFixed(1)} s. Confira se os dois são do mesmo vídeo.`);
  }
  return { props: { ...reel, frases }, durationInFrames: Math.max(1, Math.round((duracao / 1000) * FPS)) };
};

export function Root() {
  return (
    <Composition
      id="Reel"
      component={Video}
      width={LARGURA}
      height={ALTURA}
      fps={FPS}
      durationInFrames={FPS}
      defaultProps={{ ...(exemplo as Omit<Props, 'frases'>), frases: [] }}
      calculateMetadata={preparar}
    />
  );
}
