import type { Lesson } from '../../types';
import atlas from './atlas';
import contentPipeline from './content-pipeline';
import entrees from './entrees';
import inputManager from './input-manager';
import spriteAnimation from './sprite-animation';
import textures from './textures';

export const fondationsLessons: Lesson[] = [contentPipeline, textures, atlas, spriteAnimation, entrees, inputManager];
