// Desenha quadros de verdade e mede os pixels. Na primeira vez, o Remotion baixa o navegador dele.
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { ALL_FORMATS, FilePathSource, Input } from 'mediabunny';
import { PNG } from 'pngjs';
import { MARGEM } from '../src/medidas.ts';

const RAIZ = fileURLToPath(new URL('../', import.meta.url));
const FUNDO = [0x1b, 0x1a, 0x18];
const COR = '#e01fe0'; // uma cor que não aparece em mais nada
const QUADRO_DA_COR = [0xe0, 0x1f, 0xe0];
const QUADRO_DA_LEGENDA = [0x0f, 0x0f, 0x0f];
const reel = { titulo: 'Pão de ontem vira pão de hoje', assinatura: '@perfil', video: '', legenda: 'fala.srt', cor: COR, enquadramento: 'cobrir', frases: [] };

const LARGO = 'MWMWMWM MWMWMWMWM WMWMWMWM MWMWMWMWMW WMWMWMWMW MWMWMWM MWMWMWMWMW MWMWMWMWMWM';

let pasta: string;
let serveUrl: string;

before(async () => {
  pasta = mkdtempSync(join(tmpdir(), 'reels-quadro-'));
  const publicDir = join(pasta, 'public');
  mkdirSync(publicDir);
  cpSync(join(RAIZ, 'public/fontes'), join(publicDir, 'fontes'), { recursive: true });
  cpSync(join(RAIZ, 'testes/som.mp4'), join(publicDir, 'som.mp4'));
  writeFileSync(join(publicDir, 'fala.srt'), '1\n00:00:01,000 --> 00:00:02,000\nOi, tudo bem?\n\n2\n00:00:03,000 --> 00:00:04,000\nMWMWMWMW MWMWMWMWM MWMWMWMWM MWMWMWMW MWMWMWMWMWM MWMWM\n');
  writeFileSync(join(publicDir, 'curta.srt'), '1\n00:00:00,000 --> 00:00:01,000\nOi\n');
  serveUrl = await bundle({ entryPoint: join(RAIZ, 'src/index.ts'), publicDir, outDir: join(pasta, 'site') });
});
after(() => rmSync(pasta, { recursive: true, force: true }));

const compor = (mudanca: object = {}) => selectComposition({ serveUrl, id: 'Reel', inputProps: { ...reel, ...mudanca } });

async function quadro(frame: number, mudanca: object = {}) {
  const inputProps = { ...reel, ...mudanca };
  const { buffer } = await renderStill({ composition: await compor(mudanca), serveUrl, inputProps, frame, imageFormat: 'png', output: null });
  const png = PNG.sync.read(buffer!);
  /** O retângulo que contém todos os pixels aprovados, ou null. */
  const caixa = (serve: (r: number, g: number, b: number) => boolean) => {
    let [x0, y0, x1, y1] = [Infinity, Infinity, -1, -1];
    for (let y = 0; y < png.height; y++) {
      for (let x = 0; x < png.width; x++) {
        const i = (y * png.width + x) * 4;
        if (!serve(png.data[i], png.data[i + 1], png.data[i + 2])) continue;
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      }
    }
    return x1 < 0 ? null : { x0, y0, x1, y1 };
  };
  const daCor = (c: number[]) => caixa((r, g, b) => r === c[0] && g === c[1] && b === c[2]);
  return { largura: png.width, altura: png.height, titulo: daCor(QUADRO_DA_COR), legenda: daCor(QUADRO_DA_LEGENDA), tudo: caixa((r, g, b) => r !== FUNDO[0] || g !== FUNDO[1] || b !== FUNDO[2]), daCor };
}

function dentroDaMargem(c: { x0: number; y0: number; x1: number; y1: number }) {
  assert.ok(c.x0 >= MARGEM.lado && c.x1 < 1080 - MARGEM.lado, `lados: ${JSON.stringify(c)}`);
  assert.ok(c.y0 >= MARGEM.cima && c.y1 < 1920 - MARGEM.baixo, `altura: ${JSON.stringify(c)}`);
}

test('o título fica no mesmo lugar do primeiro ao último quadro', async () => {
  const { durationInFrames } = await compor();
  assert.equal(durationInFrames, Math.round(4.8 * 30));
  const [a, b, c] = [await quadro(0), await quadro(45), await quadro(durationInFrames - 1)];
  assert.equal(a.largura, 1080);
  assert.equal(a.altura, 1920);
  assert.ok(a.titulo);
  assert.deepEqual(b.titulo, a.titulo);
  assert.deepEqual(c.titulo, a.titulo);
  dentroDaMargem(a.titulo);
});

test('a legenda entra e sai no quadro certo', async () => {
  assert.equal((await quadro(29)).legenda, null);
  assert.ok((await quadro(30)).legenda);
  assert.ok((await quadro(59)).legenda);
  assert.equal((await quadro(60)).legenda, null);
});

test('título de 80 letras largas e frase larga cabem sem sair da margem nem se cruzar', async () => {
  const q = await quadro(100, { titulo: LARGO, assinatura: '@perfil.com.nome.bem.comprido.mesmo' });
  assert.ok(q.titulo && q.legenda && q.tudo);
  dentroDaMargem(q.tudo); // conta também qualquer letra que vazasse dos quadros
  assert.ok(q.titulo.y1 < q.legenda.y0);
});

test('cobrir enche a tela com o vídeo; inteiro deixa o fundo em volta', async () => {
  const video = { video: 'som.mp4', legenda: 'curta.srt' };
  const cheio = await quadro(50, video);
  assert.deepEqual(cheio.tudo, { x0: 0, y0: 0, x1: 1079, y1: 1919 });
  assert.equal(cheio.daCor(FUNDO), null);
  const inteiro = await quadro(50, { ...video, enquadramento: 'inteiro' });
  assert.equal(inteiro.daCor(FUNDO)?.y0, 0);
});

test('legenda de outro vídeo e arquivo que falta param com explicação', async () => {
  await assert.rejects(compor({ video: 'som.mp4' }), /A legenda vai até 4\.0 s, mas o vídeo acaba em 2\.0 s/);
  await assert.rejects(compor({ legenda: 'sumiu.srt' }), /Não achei a legenda "sumiu\.srt"/);
});

test('o arquivo final sai em 1080x1920, H.264, com a duração e o som do vídeo', async () => {
  const mudanca = { video: 'som.mp4', legenda: 'curta.srt' };
  const saida = join(pasta, 'fim.mp4');
  await renderMedia({ composition: await compor(mudanca), serveUrl, inputProps: { ...reel, ...mudanca }, codec: 'h264', outputLocation: saida, concurrency: 1 });
  assert.ok(statSync(saida).size > 10_000);
  const entrada = new Input({ source: new FilePathSource(saida), formats: ALL_FORMATS });
  const imagem = await entrada.getPrimaryVideoTrack();
  assert.equal(imagem?.codec, 'avc');
  assert.deepEqual([imagem?.displayWidth, imagem?.displayHeight], [1080, 1920]);
  assert.ok(await entrada.getPrimaryAudioTrack(), 'tem som');
  assert.ok(Math.abs((await entrada.computeDuration()) - 2) < 0.1);
  entrada.dispose();
});
