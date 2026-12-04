import levelOne from './level-01.js';
import levelTwo from './level-02.js';
import levelThree from './level-03.js';
import { bonusLevels } from './level-pack.js';

export const levels = [levelOne, levelTwo, levelThree, ...bonusLevels];
export const getLevel = (id) => levels.find((level) => level.id === Number(id)) ?? levels[0];
