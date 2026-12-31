import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { argumentos, conferir } from '../src/fazer.ts';
import { cortar, fraseEm, lerFrases, MAIOR_FRASE } from '../src/frases.ts';
import { equilibrar } from '../src/linhas.ts';
import { contraste, corDaLetra, lerReel } from '../src/reel.ts';

const srt = (...falas: [string, string, string][]) => falas.map(([de, ate, texto], i) => `${i + 1}\n00:00:${de} --> 00:00:${ate}\n${texto}\n`).join('\n');
const BOM = { titulo: 'Um título', legenda: 'fala.srt' };

test('frase curta fica inteira', () => assert.deepEqual(cortar('Oi, tudo bem?'), ['Oi, tudo bem?']));

test('corta primeiro no fim da frase, depois na vírgula, depois no espaço', () => {
  assert.deepEqual(cortar('Fatiado, ele vira torrada na frigideira. Sobrou de novo? Rale e guarde.'), ['Fatiado, ele vira torrada na frigideira.', 'Sobrou de novo? Rale e guarde.']);
  assert.deepEqual(cortar('Quando a massa dobra de tamanho na tigela, ela já pode ir para a forma'), ['Quando a massa dobra de tamanho na tigela,', 'ela já pode ir para a forma']);
  assert.deepEqual(cortar('uma fala corrida sem nenhum sinal que passa do limite de letras'), ['uma fala corrida sem nenhum sinal', 'que passa do limite de letras']);
});

test('nenhum pedaço passa do limite, e nenhuma palavra some', () => {
  const texto = 'Primeiro separe a farinha, o fermento e o sal. Depois junte a água aos poucos, sem pressa, até a massa soltar da mão! Cubra com um pano e espere uma hora e meia num lugar sem vento.';
  const pedacos = cortar(texto);
  assert.ok(pedacos.every((p) => p.length <= MAIOR_FRASE), JSON.stringify(pedacos));
  assert.equal(pedacos.join(' '), texto);
});

test('número com vírgula ou ponto não é cortado no meio', () => {
  assert.ok(cortar('O quilo do pão francês sai por R$ 19,90 na padaria da esquina da praça').some((p) => p.includes('19,90')));
});

test('palavra única gigante não trava', () => assert.equal(cortar('a'.repeat(200)).length, 1));

test('o tempo da fala cortada é dividido pelo tamanho, sem buraco e sem passar do fim', () => {
  const f = lerFrases(srt(['01,000', '05,000', 'Fatiado, ele vira torrada na frigideira. Sobrou de novo? Rale e guarde.']));
  assert.equal(f.length, 2);
  assert.equal(f[0].deMs, 1000);
  assert.equal(f[0].ateMs, f[1].deMs);
  assert.equal(f[1].ateMs, 5000);
  assert.ok(f[0].ateMs - f[0].deMs > f[1].ateMs - f[1].deMs);
});

test('buraco pequeno fecha; pausa de verdade fica', () => {
  const f = lerFrases(srt(['00,000', '01,000', 'Um'], ['01,200', '02,000', 'Dois'], ['03,000', '04,000', 'Três']));
  assert.equal(f[0].ateMs, 1200);
  assert.equal(f[1].ateMs, 2000);
  assert.equal(fraseEm(f, 2500), undefined);
});

test('falas que se cruzam: a de antes sai quando a nova entra', () => {
  const f = lerFrases(srt(['00,000', '02,000', 'Um'], ['01,000', '03,000', 'Dois']));
  assert.equal(fraseEm(f, 1500)?.texto, 'Dois');
});

test('a frase entra no seu milissegundo e sai no fim', () => {
  const f = lerFrases(srt(['01,000', '02,000', 'Um']));
  assert.equal(fraseEm(f, 999), undefined);
  assert.equal(fraseEm(f, 1000)?.texto, 'Um');
  assert.equal(fraseEm(f, 2000), undefined);
});

test('tira itálico, posição e quebra de linha, e aceita arquivo do Windows', () => {
  const f = lerFrases(`\uFEFF${srt(['00,000', '01,000', '<i>Pão</i> {\\an8}de\nontem'])}`.replaceAll('\n', '\r\n'));
  assert.equal(f[0].texto, 'Pão de ontem');
});

test('legenda com defeito diz a linha ou a fala', () => {
  assert.throws(() => lerFrases('1\n00:00:01 --> 00:00:02,000\nOi\n'), /perto da linha 2/);
  assert.throws(() => lerFrases(''), /vazia/);
  assert.throws(() => lerFrases(srt(['05,000', '06,000', 'Um'], ['01,000', '02,000', 'Dois'])), /fala 2 .* começa antes/);
  assert.throws(() => lerFrases(srt(['01,000', '01,000', 'Um'])), /termina na mesma hora/);
});

test('as linhas ficam parecidas, com todas as palavras', () => {
  const letras = (t: string) => t.length;
  assert.deepEqual(equilibrar('Pão de ontem vira pão de hoje', 2, letras), ['Pão de ontem', 'vira pão de hoje']);
  assert.deepEqual(equilibrar('Sobrou de novo? Rale e guarde', 1, letras), ['Sobrou de novo? Rale e guarde']);
  assert.deepEqual(equilibrar('Oi', 3, letras), ['Oi']);
  assert.equal(equilibrar('um dois três quatro cinco seis sete', 3, letras).join(' '), 'um dois três quatro cinco seis sete');
});

test('reel.json: completa o que falta e junta os enganos', () => {
  assert.equal(lerReel(BOM).enquadramento, 'cobrir');
  assert.throws(() => lerReel({ ...BOM, titlo: 'x' }), /não conheço o campo "titlo"/);
  assert.throws(() => lerReel({ ...BOM, titulo: 3 }), /entre aspas/);
  assert.throws(() => lerReel([]), /objeto/);
  assert.throws(() => lerReel({ titulo: 'x'.repeat(81), legenda: 'a.txt', cor: 'amarelo', enquadramento: 'torto' }), (e: Error) => e.message.split('\n').length === 4);
});

test('vídeo e legenda não saem da pasta public', () => {
  for (const fora of ['../a.srt', 'a/../../b.srt', 'C:\\a.srt', '/a.srt', 'https://a.com/a.srt']) assert.throws(() => lerReel({ ...BOM, legenda: fora }), /pasta public/, fora);
});

test('a letra do título é legível em qualquer cor de fundo', () => {
  assert.equal(corDaLetra('#ffd23f'), '#141414');
  assert.equal(corDaLetra('#12355b'), '#ffffff');
  for (let i = 0; i < 4096; i++) {
    const cor = `#${[i >> 8, (i >> 4) & 15, i & 15].map((n) => n.toString(16).repeat(2)).join('')}`;
    assert.ok(contraste(cor, corDaLetra(cor)) >= 4.2, cor);
  }
});

test('confere os arquivos antes de abrir o navegador', () => {
  const raiz = fileURLToPath(new URL('../', import.meta.url));
  assert.equal(conferir(join(raiz, 'reel.json')).video, 'pao.mp4');
  const pasta = mkdtempSync(join(tmpdir(), 'reels-'));
  try {
    const arquivo = join(pasta, 'reel.json');
    writeFileSync(arquivo, '{ "titulo": "a" "legenda": "b.srt" }');
    assert.throws(() => conferir(arquivo), /erro de escrita/);
    writeFileSync(arquivo, JSON.stringify(BOM));
    assert.throws(() => conferir(arquivo, pasta), /Não achei "fala.srt"/);
    writeFileSync(join(pasta, 'fala.srt'), srt(['00,000', '01,000', 'Oi']));
    assert.equal(conferir(arquivo, pasta).titulo, 'Um título');
  } finally {
    rmSync(pasta, { recursive: true, force: true });
  }
});

test('campo que faltou vai vazio, e não com o valor do exemplo', () => {
  const props = argumentos(lerReel(BOM), 'saida/a.mp4', ['--concurrency=1']).find((a) => a.startsWith('--props='))!;
  assert.deepEqual(JSON.parse(props.slice('--props='.length)), { titulo: 'Um título', assinatura: '', video: '', legenda: 'fala.srt', cor: '#ffd23f', enquadramento: 'cobrir' });
});
