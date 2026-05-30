import { createActionGroup, emptyProps, props } from '@ngrx/store';

import { ModelFormatFilter, ModelInfo } from '../../core/models/model.types';

export const ModelsActions = createActionGroup({
  source: 'Models',
  events: {
    'Load Models': emptyProps(),
    'Load Models Success': props<{ models: ModelInfo[] }>(),
    'Load Models Failure': props<{ error: string }>(),
    'Set Format Filter': props<{ formatFilter: ModelFormatFilter }>(),
  },
});
