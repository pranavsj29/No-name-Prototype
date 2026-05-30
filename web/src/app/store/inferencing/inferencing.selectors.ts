import { createSelector } from '@ngrx/store';

import { detectTruthDataFormat } from '../../core/utils/truth-data';
import { selectModelEntities } from '../models/models.selectors';
import {
  selectDeploymentTarget,
  selectInferencingState,
  selectSelectedModelId,
  selectSubmission,
} from './inferencing.reducer';

export const selectInferencingSelectedModel = createSelector(
  selectSelectedModelId,
  selectModelEntities,
  (modelId, entities) => (modelId ? entities[modelId] ?? null : null),
);

export const selectInferencingSubmitting = createSelector(selectSubmission, (submission) => submission.loading);

export const selectInferencingStatusMessage = createSelector(selectSubmission, (submission) => {
  if (submission.error) {
    return submission.error;
  }

  if (submission.successMessage && submission.lastJobId) {
    return `${submission.successMessage} Job ID: ${submission.lastJobId}`;
  }

  return submission.successMessage;
});

export const selectInferencingStatusError = createSelector(selectSubmission, (submission) => !!submission.error);

export const selectInferencingForm = createSelector(selectInferencingState, (state) => ({
  selectedModelId: state.selectedModelId,
  deploymentTarget: state.deploymentTarget,
  truthDataPath: state.truthDataPath,
  truthDataFile: state.truthDataFile,
}));

export const selectInferencingTruthDataError = createSelector(
  selectInferencingState,
  (state) => state.truthDataError,
);

export const selectInferencingTruthDataFormat = createSelector(selectInferencingForm, (form) => {
  if (form.truthDataFile) {
    return form.truthDataFile.format;
  }

  const trimmedPath = form.truthDataPath.trim();
  return trimmedPath ? detectTruthDataFormat(trimmedPath) : null;
});

export const selectInferencingNeedsDefaultModel = createSelector(
  selectInferencingState,
  (state) => !state.selectedModelId,
);

export { selectDeploymentTarget };
