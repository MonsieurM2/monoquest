import { clean } from '../../../content/code/clean';
import game1_17 from '../../../content/code/game1-17.cs?raw';
import scene from '../../../content/code/Scene.cs?raw';
import tileset from '../../../content/code/Tileset.cs?raw';

export const code = {
  tileset: clean(tileset),
  scene: clean(scene),
  game1_17: clean(game1_17),
};
