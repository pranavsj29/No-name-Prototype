import { createSelector } from '@ngrx/store';

import { selectModelEntities } from '../models/models.selectors';
import { selectFinetuningState, selectSelectedModelId, selectSubmission } from './finetuning.reducer';

export const selectFinetuningSelectedModel = createSelector(
  selectSelectedModelId,
  selectModelEntities,
  (modelId, entities) => (modelId ? entities[modelId] ?? null : null),
);

export const selectFinetuningSubmitting = createSelector(selectSubmission, (submission) => submission.loading);

export const selectFinetuningStatusMessage = createSelector(selectSubmission, (submission) => {
  if (submission.error) {
    return submission.error;
  }

  if (submission.successMessage && submission.lastJobId) {
    return `${submission.successMessage} Job ID: ${submission.lastJobId}`;
  }

  return submission.successMessage;
});

export const selectFinetuningStatusError = createSelector(selectSubmission, (submission) => !!submission.error);

export const selectFinetuningForm = createSelector(selectFinetuningState, (state) => ({
  selectedModelId: state.selectedModelId,
  truthDataPath: state.truthDataPath,
  truthDataFile: state.truthDataFile,
}));

export const selectFinetuningInitialized = createSelector(
  selectFinetuningState,
  (state) => state.initialized,
);
