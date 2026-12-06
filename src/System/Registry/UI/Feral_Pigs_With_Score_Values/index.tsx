/**
 * System/Registry/UI/Feral_Pigs_With_Score_Values/index.tsx
 */
import { FeralPigsWithScoreValuesGeneralRegistry } from './General/index.tsx';

export const FeralPigsWithScoreValuesUIRegistry = {
  id: 'Feral_Pigs_With_Score_Values_UI_Registry',
  name: 'Feral Pigs With Score Values UI Registry Node',
  version: '1.0.0',
  type: 'Subsystem_Registry',
  status: 'active',
  modules: {
    general: FeralPigsWithScoreValuesGeneralRegistry,
  },
};

export default FeralPigsWithScoreValuesUIRegistry;
