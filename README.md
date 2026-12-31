# reels-remotion-br

[![CI](https://github.com/luclopes/reels-remotion-br/actions/workflows/ci.yml/badge.svg)](https://github.com/luclopes/reels-remotion-br/actions/workflows/ci.yml)
[![Licença do modelo: MIT](https://img.shields.io/badge/licen%C3%A7a_do_modelo-MIT-green.svg)](LICENSE)

Modelo para Reels, Shorts e TikTok com o **título parado no alto** e a **legenda frase a frase**.
Você põe o vídeo e a legenda numa pasta, escreve o título e roda um comando. Feito com [Remotion](https://www.remotion.dev).

<img src="docs/demo.gif" width="270" alt="Vídeo vertical de pão. O título Pão de ontem vira pão de hoje fica parado num quadro amarelo, e a legenda troca de frase embaixo.">

Este vídeo saiu do exemplo deste repositório, sem edição depois: [reel.json](reel.json) e [pao.srt](public/pao.srt).

> **Atenção à licença.** Este modelo é MIT. O Remotion, que faz o vídeo, **não é**: ele tem licença própria e é pago para
> empresas com mais de 3 pessoas. [Veja se você precisa pagar](#licenças).

## Como usar

Você precisa do [Node.js](https://nodejs.org) 22.18 ou mais novo. No primeiro vídeo, o Remotion baixa um navegador de uns 130 MB.

```sh
git clone https://github.com/luclopes/reels-remotion-br
cd reels-remotion-br
npm install
npm run video
```

O resultado fica em `saida/reel.mp4`: 1080 por 1920, 30 quadros por segundo, com o som do seu vídeo.

Para fazer o seu:

1. Copie o vídeo e o arquivo `.srt` para a pasta `public`.
2. Escreva os nomes e o título no `reel.json`.
3. Rode `npm run video`.

```json
{
  "titulo": "Pão de ontem vira pão de hoje",
  "assinatura": "@padaria.tresfornadas",
  "video": "pao.mp4",
  "legenda": "pao.srt",
  "cor": "#ffd23f",
  "enquadramento": "cobrir"
}
```

| Campo | O que é |
| --- | --- |
| `titulo` | Até 80 letras. O tamanho da letra se ajusta para caber em 3 linhas |
| `legenda` | O arquivo `.srt` da pasta `public` |
| `video` | O arquivo da pasta `public`. Sem ele, o fundo fica liso e a duração é a da legenda |
| `assinatura` | O @ do perfil, embaixo do título. Pode faltar |
| `cor` | A cor do quadro do título. A letra fica preta ou branca, a que der para ler |
| `enquadramento` | `cobrir` enche a tela. `inteiro` mostra o vídeo todo, bom para vídeo deitado |

Vários vídeos? Faça um arquivo para cada um: `npm run video -- receita.json` escreve `saida/receita.mp4`.

Para ver antes de gravar e ajustar com calma, `npm run estudio` abre a prévia no navegador.

O computador ficou lento? `npm run video -- --concurrency=1` usa menos memória e demora mais.
O exemplo de 16 segundos levou perto de 3 minutos assim, num PC com Windows, contando a descida do navegador.

## De onde vem a legenda

De qualquer programa que exporte `.srt`. O [legenda-palavra](https://github.com/luclopes/legenda-palavra), também livre, escuta o áudio
no seu computador e escreve só o `.srt` com as opções `--so-legenda --palavras 9`.

Fala comprida vira mais de uma frase na tela. O corte procura o fim da frase, depois a vírgula, depois o espaço, e o tempo é dividido pelo tamanho de cada pedaço.
Como esse tempo é uma conta, e não uma escuta, confira as falas longas. Se uma troca sair fora da hora, divida a fala no `.srt`.

## O que ele confere por você

- O título e a legenda ficam longe das bordas, onde os aplicativos põem botões e texto: 14% livres em cima, 35% embaixo e 6% dos lados. É uma folga nossa, não um número oficial. Muda em `src/medidas.ts`.
- Nome de arquivo errado, legenda fora de ordem e cor inválida param antes de começar, com a explicação.
- Legenda que passa do fim do vídeo também para: quase sempre é de outro vídeo.

## O que ele não faz

- Não transcreve, não corta o vídeo e não põe música.
- Não acende palavra por palavra. Para isso, use o [legenda-palavra](https://github.com/luclopes/legenda-palavra).
- Não tem emoji na letra do modelo: ele aparece com o desenho do seu sistema.
- Só escreve com o alfabeto latino. Outros alfabetos pedem outra letra, em `src/fonte.ts`.

## Licenças

**O modelo** (o que está neste repositório) é [MIT](LICENSE). As fotos do exemplo são CC0 e a letra é OFL: veja os [créditos](CREDITOS.md).

**O Remotion** é instalado à parte pelo `npm install` e segue a [licença dele](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md), que não é de código aberto. Li em 31/12/2026, na versão 4.0.553:

| Quem é você | Remotion |
| --- | --- |
| Uma pessoa | de graça, inclusive para vender os vídeos |
| Empresa com até 3 pessoas | de graça, inclusive para vender os vídeos |
| Organização sem fins lucrativos | de graça |
| Empresa só testando, sem uso comercial ainda | de graça |
| Empresa com 4 pessoas ou mais | [licença paga](https://www.remotion.dev/docs/license/pricing) |

Se o seu cliente vai receber e rodar o projeto, e não só o vídeo pronto, o Remotion [soma as pessoas das duas empresas](https://www.remotion.dev/docs/license/faq).
Ninguém pode vender ou relicenciar uma versão modificada do próprio Remotion. A versão 5 vai mudar um pouco a licença.

Isto é um resumo, não aconselhamento jurídico. Vale o texto do Remotion, então leia antes de usar numa empresa.
Este projeto não tem ligação com o Remotion.

## Ajudar

Veja o [CONTRIBUTING.md](CONTRIBUTING.md). Feito por [Lucas Lopes](https://github.com/luclopes).
