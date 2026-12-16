import animatedSprite from '../../../content/code/AnimatedSprite.cs?raw';
import animation from '../../../content/code/Animation.cs?raw';
import { clean } from '../../../content/code/clean';
import game1_09 from '../../../content/code/game1-09.cs?raw';
import inputManager from '../../../content/code/InputManager.cs?raw';
import sprite from '../../../content/code/Sprite.cs?raw';
import textureRegion from '../../../content/code/TextureRegion.cs?raw';

export const code = {
  textureRegion: clean(textureRegion),
  sprite: clean(sprite),
  animation: clean(animation),
  animatedSprite: clean(animatedSprite),
  game1_09: clean(game1_09),
  inputManager: clean(inputManager),
};
