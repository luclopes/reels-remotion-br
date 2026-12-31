// npm run video                 → usa o reel.json e escreve saida/reel.mp4
// npm run video -- outro.json   → escreve saida/outro.mp4. O que vier depois vai para o Remotion: --concurrency=1
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lerFrases } from './frases.ts';
import { Engano, lerReel, type Reel } from './reel.ts';

const RAIZ = fileURLToPath(new URL('../', import.meta.url));

/** Confere tudo o que dá para conferir antes de abrir o navegador e gastar minutos. */
export function conferir(arquivo: string, pastaPublic = join(RAIZ, 'public')): Reel {
  if (!existsSync(arquivo)) throw new Engano(`Não achei o arquivo ${arquivo}.`);
  let dado: unknown;
  try {
    dado = JSON.parse(readFileSync(arquivo, 'utf8').replace(/^\uFEFF/, ''));
  } catch {
    throw new Engano(`O ${basename(arquivo)} tem um erro de escrita. Confira as aspas e se há uma vírgula no fim de cada linha, menos na última.`);
  }
  const reel = lerReel(dado);
  for (const nome of [reel.video, reel.legenda].filter(Boolean)) {
    if (!existsSync(join(pastaPublic, nome))) throw new Engano(`Não achei "${nome}" na pasta public. Confira o nome, com maiúsculas e o final.`);
  }
  lerFrases(readFileSync(join(pastaPublic, reel.legenda), 'utf8'));
  return reel;
}

/**
 * O Remotion mistura o que recebe com o reel.json, que é o exemplo. Por isso vai o reel completo, com os campos vazios:
 * quem não escreveu "video" quer fundo liso, e não o vídeo do pão.
 */
export function argumentos(reel: Reel, saida: string, extras: string[] = []): string[] {
  return ['render', 'src/index.ts', 'Reel', saida, `--props=${JSON.stringify(reel)}`, ...extras];
}

function comando(escrito: string[]): number {
  const [arquivo, extras] = escrito[0] && !escrito[0].startsWith('-') ? [escrito[0], escrito.slice(1)] : ['reel.json', escrito];
  const caminho = resolve(arquivo);
  let reel: Reel;
  try {
    reel = conferir(caminho);
  } catch (erro) {
    if (!(erro instanceof Engano)) throw erro;
    console.error(`O vídeo não foi feito.\n${erro.message}`);
    return 1;
  }
  const saida = `saida/${basename(caminho).replace(/\.json$/i, '')}.mp4`;
  const remotion = join(dirname(createRequire(import.meta.url).resolve('@remotion/cli/package.json')), 'remotion-cli.js');
  const { status } = spawnSync(process.execPath, [remotion, ...argumentos(reel, saida, extras)], { cwd: RAIZ, stdio: 'inherit' });
  if (status === 0) console.log(`\nPronto: ${saida}`);
  return status ?? 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = comando(process.argv.slice(2));
