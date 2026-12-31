import { Config } from '@remotion/cli/config';

Config.setEntryPoint('src/index.ts');
Config.setOverwriteOutput(true);
// O aplicativo comprime o vídeo de novo quando você publica. Sair daqui com folga ajuda a letra a continuar nítida.
Config.setCrf(18);
// As cores como os celulares e os aplicativos esperam.
Config.setColorSpace('bt709');
