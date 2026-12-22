import animatedSprite from '../../../content/code/AnimatedSprite.cs?raw';
import animation from '../../../content/code/Animation.cs?raw';
import { clean } from '../../../content/code/clean';
import gamePadInfo from '../../../content/code/GamePadInfo.cs?raw';
import game1_09 from '../../../content/code/game1-09.cs?raw';
import inputManager from '../../../content/code/InputManager.cs?raw';
import keyboardInfo from '../../../content/code/KeyboardInfo.cs?raw';
import mouseButton from '../../../content/code/MouseButton.cs?raw';
import mouseInfo from '../../../content/code/MouseInfo.cs?raw';
import sprite from '../../../content/code/Sprite.cs?raw';
import textureAtlas from '../../../content/code/TextureAtlas.cs?raw';
import textureAtlas09 from '../../../content/code/TextureAtlas-23.cs?raw';
import textureRegion from '../../../content/code/TextureRegion.cs?raw';

export const code = {
  textureRegion: clean(textureRegion),
  textureAtlas: clean(textureAtlas),
  textureAtlas09: clean(textureAtlas09),
  sprite: clean(sprite),
  animation: clean(animation),
  animatedSprite: clean(animatedSprite),
  game1_09: clean(game1_09),
  keyboardInfo: clean(keyboardInfo),
  mouseButton: clean(mouseButton),
  mouseInfo: clean(mouseInfo),
  gamePadInfo: clean(gamePadInfo),
  inputManager: clean(inputManager),
};
