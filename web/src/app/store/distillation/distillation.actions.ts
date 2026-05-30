import { createActionGroup, emptyProps, props } from '@ngrx/store';

export const DistillationActions = createActionGroup({
  source: 'Distillation',
  events: {
    Init: emptyProps(),
    'Set Teacher Model Id': props<{ teacherModelId: string }>(),
    'Set Student Model Id': props<{ studentModelId: string }>(),
    'Submit Job': emptyProps(),
    'Submit Job Success': props<{ message: string; jobId: string }>(),
    'Submit Job Failure': props<{ error: string }>(),
    'Clear Status': emptyProps(),
  },
});
