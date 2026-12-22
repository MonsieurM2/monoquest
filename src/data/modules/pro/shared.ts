import animatedButton from '../../../content/code/AnimatedButton.cs?raw';
import bat from '../../../content/code/Bat.cs?raw';
import { clean } from '../../../content/code/clean';
import core_17 from '../../../content/code/core-17.cs?raw';
import gameController from '../../../content/code/GameController.cs?raw';
import gameScene from '../../../content/code/GameScene.cs?raw';
import gameSceneUI from '../../../content/code/GameSceneUI.cs?raw';
import game1_23 from '../../../content/code/game1-23.cs?raw';
import grayscaleEffect from '../../../content/code/grayscaleEffect.fx?raw';
import optionsSlider from '../../../content/code/OptionsSlider.cs?raw';
import slime from '../../../content/code/Slime.cs?raw';
import slimeSegment from '../../../content/code/SlimeSegment.cs?raw';
import textureRegion23 from '../../../content/code/TextureRegion-23.cs?raw';
import titleScene20 from '../../../content/code/TitleScene-20.cs?raw';
import titleScene21 from '../../../content/code/TitleScene-21.cs?raw';

export const code = {
  slimeSegment: clean(slimeSegment),
  slime: clean(slime),
  bat: clean(bat),
  gameController: clean(gameController),
  gameScene: clean(gameScene),
  gameSceneUI: clean(gameSceneUI),
  titleScene20: clean(titleScene20),
  titleScene21: clean(titleScene21),
  // Le fichier final de l’écran-titre et le Core final sont les mêmes
  // qu’aux chapitres 17 et 21 : on réutilise la même source.
  titleScene23: clean(titleScene21),
  animatedButton: clean(animatedButton),
  optionsSlider: clean(optionsSlider),
  textureRegion23: clean(textureRegion23),
  game1_23: clean(game1_23),
  core_23: clean(core_17),
  grayscaleEffect: clean(grayscaleEffect),
};
