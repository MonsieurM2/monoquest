import type { Lesson } from '../../types';
import accessibilite from './accessibilite';
import debogage from './debogage';
import plateformes from './plateformes';
import sauvegarde from './sauvegarde';
import tests from './tests';

export const bonusLessons: Lesson[] = [sauvegarde, debogage, tests, plateformes, accessibilite];
