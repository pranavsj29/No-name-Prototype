import { createSelector } from '@ngrx/store';

import { detectTruthDataFormat } from '../../core/utils/truth-data';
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
  truthDataPath: state.truthDataPath,
  truthDataFile: state.truthDataFile,
}));

export const selectDistillationTruthDataError = createSelector(
  selectDistillationState,
  (state) => state.truthDataError,
);

export const selectDistillationTruthDataFormat = createSelector(selectDistillationForm, (form) => {
  if (form.truthDataFile) {
    return form.truthDataFile.format;
  }

  const trimmedPath = form.truthDataPath.trim();
  return trimmedPath ? detectTruthDataFormat(trimmedPath) : null;
});

export const selectDistillationNeedsDefaults = createSelector(
  selectDistillationState,
  (state) => !state.teacherModelId || !state.studentModelId,
);
