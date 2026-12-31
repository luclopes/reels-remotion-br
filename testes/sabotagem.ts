// Quebra o modelo de propósito, um defeito por vez, numa cópia. Cada defeito precisa derrubar algum teste.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('../', import.meta.url));
const DEFEITOS: [defeito: string, arquivo: string, certo: string, errado: string, teste: string][] = [
  ['a frase fica um instante a mais', 'src/frases.ts', 'ms < f.ateMs', 'ms <= f.ateMs', 'leitura'],
  ['a legenda pisca nos buracos pequenos', 'src/frases.ts', 'const PISCADA_MS = 250', 'const PISCADA_MS = 0', 'leitura'],
  ['o pedaço cortado perde o começo', 'src/frases.ts', 'texto.slice(corte)', 'texto.slice(corte + 3)', 'leitura'],
  ['a legenda pode sair da pasta', 'src/reel.ts', `|| reel[campo].split(/[\\\\/]/).includes('..')`, '', 'leitura'],
  ['letra branca em fundo claro', 'src/reel.ts', '>= contraste(fundo', '< contraste(fundo', 'leitura'],
  ['uma palavra fica sozinha na linha', 'src/linhas.ts', 'maiorDe(tentativa) < maiorDe(melhor)', 'maiorDe(tentativa) > maiorDe(melhor)', 'leitura'],
  ['título alto demais, embaixo dos botões do aplicativo', 'src/Video.tsx', 'top: MARGEM.cima', 'top: 120', 'quadro'],
  ['frase comprida não diminui', 'src/Video.tsx', 'maxFontSize: maior })', 'maxFontSize: maior }) && { fontSize: maior, lines: ["", ""] }', 'quadro'],
  ['vídeo inteiro sai cortado', 'src/Video.tsx', "? 'cover' : 'contain'", "? 'cover' : 'cover'", 'quadro'],
  ['legenda de outro vídeo passa', 'src/Root.tsx', 'if (fim > duracao + FOLGA_MS)', 'if (false)', 'quadro'],
];

const copia = mkdtempSync(join(tmpdir(), 'reels-sabotagem-'));
const atalho = join(copia, 'node_modules');
let escaparam = 0;
try {
  cpSync(RAIZ, copia, { recursive: true, filter: (c) => !['node_modules', '.git', 'saida'].includes(basename(c)) });
  symlinkSync(join(RAIZ, 'node_modules'), atalho, 'junction');
  const passa = (nome: string) => spawnSync(process.execPath, ['--test', `testes/${nome}.test.ts`], { cwd: copia }).status === 0;
  for (const nome of new Set(DEFEITOS.map((d) => d[4]))) if (!passa(nome)) throw new Error(`${nome} já falha sem defeito nenhum`);
  for (const [defeito, arquivo, certo, errado, teste] of DEFEITOS) {
    const caminho = join(copia, arquivo);
    const original = readFileSync(caminho, 'utf8');
    if (original.split(certo).length !== 2) throw new Error(`"${defeito}": o trecho a quebrar mudou em ${arquivo}`);
    writeFileSync(caminho, original.replace(certo, () => errado));
    const passou = passa(teste);
    writeFileSync(caminho, original);
    if (passou) escaparam++;
    console.log(`${passou ? 'ESCAPOU' : 'pegou  '} ${defeito}`);
  }
} finally {
  unlinkSync(atalho); // solta o atalho antes, para nunca apagar o node_modules de verdade
  rmSync(copia, { recursive: true, force: true });
}
console.log(`\n${DEFEITOS.length - escaparam} de ${DEFEITOS.length} defeitos pegos.`);
process.exitCode = escaparam ? 1 : 0;
