import {
  buildStageBlueprint,
  createEnemyFromSpec,
  GROUND_Y,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './stages';

export { GROUND_Y, WORLD_HEIGHT, WORLD_WIDTH, createEnemyFromSpec };

export const SECTORS = buildStageBlueprint('rj').sectors;
export const createInitialPlatforms = () => buildStageBlueprint('rj').platforms;
export const createInitialProps = () => buildStageBlueprint('rj').props;
export const createInitialEnemies = () => buildStageBlueprint('rj').enemies;
