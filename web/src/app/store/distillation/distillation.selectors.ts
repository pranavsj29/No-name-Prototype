import { createSelector } from '@ngrx/store';

import { selectModelEntities } from '../models/models.selectors';
import { selectDistillationState, selectStudentModelId, selectSubmission, selectTeacherModelId } from './distillation.reducer';

export const selectTeacherModel = createSelector(
  selectTeacherModelId,
  selectModelEntities,
  (modelId, entities) => (modelId ? entities[modelId] ?? null : null),
);

export const selectStudentModel = createSelector(
  selectStudentModelId,
  selectModelEntities,
  (modelId, entities) => (modelId ? entities[modelId] ?? null : null),
);

export const selectDistillationSubmitting = createSelector(selectSubmission, (submission) => submission.loading);

export const selectDistillationStatusMessage = createSelector(selectSubmission, (submission) => {
  if (submission.error) {
    return submission.error;
  }

  if (submission.successMessage && submission.lastJobId) {
    return `${submission.successMessage} Job ID: ${submission.lastJobId}`;
  }

  return submission.successMessage;
});

export const selectDistillationStatusError = createSelector(selectSubmission, (submission) => !!submission.error);

export const selectDistillationForm = createSelector(selectDistillationState, (state) => ({
  teacherModelId: state.teacherModelId,
  studentModelId: state.studentModelId,
}));

export const selectDistillationNeedsDefaults = createSelector(
  selectDistillationState,
  (state) => !state.teacherModelId || !state.studentModelId,
);
