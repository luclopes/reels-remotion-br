# Como ajudar

```sh
npm install
npm run tipos
npm test             # lê legendas e desenha quadros de verdade, medindo os pixels
npm run sabotagem    # quebra o modelo de propósito e confere se os testes percebem
```

O que a gente cuida:

- quem usa mexe só no `reel.json` e na pasta `public`. Mensagem de erro diz o que fazer;
- título e legenda dentro das margens, com qualquer texto;
- todos os pacotes `remotion` e `@remotion/*` na mesma versão exata;
- foto, vídeo, letra ou som novo entra no `CREDITOS.md`, com licença que permita redistribuir;
- nada do código do Remotion copiado para cá: a licença dele é outra.

Para contar um defeito, mande o `reel.json` e o trecho da legenda. Não precisa mandar o vídeo.

O `overrides` do `package.json` troca o `ws` por uma versão corrigida, porque o Remotion 4.0.553 pede uma com falha conhecida. Dá para tirar quando ele atualizar.
