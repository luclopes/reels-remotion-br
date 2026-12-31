// O tamanho do vídeo e as margens. Mude aqui se um aplicativo mudar os botões de lugar.
export const LARGURA = 1080;
export const ALTURA = 1920;
export const FPS = 30;

/**
 * A parte da tela que fica livre dos botões e do texto do aplicativo.
 * É uma folga escolhida por nós (14% em cima, 35% embaixo, 6% dos lados), não um número oficial.
 */
export const MARGEM = { cima: 269, baixo: 672, lado: 65 };
export const LARGURA_UTIL = LARGURA - 2 * MARGEM.lado;

/** Quanto o vídeo sem imagem continua depois da última frase. */
export const SOBRA_MS = 800;
/** A legenda pode passar do fim do vídeo só por este tanto. */
export const FOLGA_MS = 500;
