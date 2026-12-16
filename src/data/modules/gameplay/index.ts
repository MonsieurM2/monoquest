import type { Lesson } from '../../types';
import audio from './audio';
import collisions from './collisions';
import defilement from './defilement';
import scenes from './scenes';
import texte from './texte';
import tilemaps from './tilemaps';

export const gameplayLessons: Lesson[] = [collisions, tilemaps, audio, texte, scenes, defilement];
