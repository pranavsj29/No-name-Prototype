import { createActionGroup, emptyProps, props } from '@ngrx/store';

import { TruthDataFileMeta } from '../../core/models/model.types';

export const FinetuningActions = createActionGroup({
  source: 'Finetuning',
  events: {
    Init: emptyProps(),
    'Set Selected Model Id': props<{ modelId: string }>(),
    'Set Truth Data Path': props<{ truthDataPath: string }>(),
    'Set Truth Data File': props<{ file: TruthDataFileMeta | null }>(),
    'Set Truth Data Error': props<{ error: string | null }>(),
    'Submit Job': emptyProps(),
    'Submit Job Success': props<{ message: string; jobId: string }>(),
    'Submit Job Failure': props<{ error: string }>(),
    'Clear Status': emptyProps(),
  },
});
