import { createActionGroup, emptyProps, props } from '@ngrx/store';

import { DeploymentTarget } from '../../core/models/model.types';

export const InferencingActions = createActionGroup({
  source: 'Inferencing',
  events: {
    Init: emptyProps(),
    'Set Selected Model Id': props<{ modelId: string }>(),
    'Set Deployment Target': props<{ target: DeploymentTarget }>(),
    'Submit Deployment': emptyProps(),
    'Submit Deployment Success': props<{ message: string; jobId: string }>(),
    'Submit Deployment Failure': props<{ error: string }>(),
    'Clear Status': emptyProps(),
  },
});
