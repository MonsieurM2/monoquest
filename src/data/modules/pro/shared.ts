import { clean } from '../../../content/code/clean';
import grayscale from '../../../content/code/grayscale.fx?raw';
import slimeSegment from '../../../content/code/SlimeSegment.cs?raw';

export const code = {
  slimeSegment: clean(slimeSegment),
  grayscale: clean(grayscale),
};
