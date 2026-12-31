import { registerRoot } from 'remotion';
import { letrasProntas } from './fonte.ts';
import { Root } from './Root.tsx';

void letrasProntas.then(() => registerRoot(Root));
