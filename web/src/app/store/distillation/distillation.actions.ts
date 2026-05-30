import { createActionGroup, emptyProps, props } from '@ngrx/store';

import { TruthDataFileMeta } from '../../core/models/model.types';

export const DistillationActions = createActionGroup({
  source: 'Distillation',
  events: {
    Init: emptyProps(),
    'Set Teacher Model Id': props<{ teacherModelId: string }>(),
    'Set Student Model Id': props<{ studentModelId: string }>(),
    'Set Truth Data Path': props<{ truthDataPath: string }>(),
    'Set Truth Data File': props<{ file: TruthDataFileMeta | null }>(),
    'Set Truth Data Error': props<{ error: string | null }>(),
    'Submit Job': emptyProps(),
    'Submit Job Success': props<{ message: string; jobId: string }>(),
    'Submit Job Failure': props<{ error: string }>(),
    'Clear Status': emptyProps(),
  },
});
