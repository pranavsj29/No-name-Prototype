import { createActionGroup, emptyProps, props } from '@ngrx/store';

import { DeploymentTarget, TruthDataFileMeta } from '../../core/models/model.types';

export const InferencingActions = createActionGroup({
  source: 'Inferencing',
  events: {
    Init: emptyProps(),
    'Set Selected Model Id': props<{ modelId: string }>(),
    'Set Deployment Target': props<{ target: DeploymentTarget }>(),
    'Set Truth Data Path': props<{ truthDataPath: string }>(),
    'Set Truth Data File': props<{ file: TruthDataFileMeta | null }>(),
    'Set Truth Data Error': props<{ error: string | null }>(),
    'Submit Deployment': emptyProps(),
    'Submit Deployment Success': props<{ message: string; jobId: string }>(),
    'Submit Deployment Failure': props<{ error: string }>(),
    'Clear Status': emptyProps(),
  },
});
