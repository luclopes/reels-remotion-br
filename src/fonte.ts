import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';

/** Para trocar a letra, ponha os dois .woff2 em public/fontes e mude os nomes aqui. */
export const FAMILIA = 'Barlow Semi Condensed';
const PESOS = { 600: 'fontes/barlow-600.woff2', 700: 'fontes/barlow-700.woff2' };

/** O título e a legenda são medidos com a letra certa, então ninguém pode desenhar antes disto terminar. */
export const letrasProntas = Promise.all(Object.entries(PESOS).map(([weight, arquivo]) => loadFont({ family: FAMILIA, url: staticFile(arquivo), weight })));
