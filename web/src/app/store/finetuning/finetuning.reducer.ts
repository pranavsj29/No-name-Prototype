import { createFeature, createReducer, on } from '@ngrx/store';

import { initialRequestStatus, TruthDataFileMeta } from '../../core/models/model.types';
import { FinetuningActions } from './finetuning.actions';

export interface FinetuningState {
  initialized: boolean;
  selectedModelId: string;
  truthDataPath: string;
  truthDataFile: TruthDataFileMeta | null;
  truthDataError: string | null;
  submission: ReturnType<typeof initialRequestStatus>;
}

export const initialFinetuningState: FinetuningState = {
  initialized: false,
  selectedModelId: '',
  truthDataPath: '',
  truthDataFile: null,
  truthDataError: null,
  submission: initialRequestStatus(),
};

export const finetuningFeature = createFeature({
  name: 'finetuning',
  reducer: createReducer(
    initialFinetuningState,
    on(FinetuningActions.init, (state) => ({ ...state, initialized: true })),
    on(FinetuningActions.setSelectedModelId, (state, { modelId }) => ({
      ...state,
      selectedModelId: modelId,
    })),
    on(FinetuningActions.setTruthDataPath, (state, { truthDataPath }) => ({
      ...state,
      truthDataPath,
      truthDataFile: null,
    })),
    on(FinetuningActions.setTruthDataFile, (state, { file }) => ({
      ...state,
      truthDataFile: file,
      truthDataPath: file?.name ?? state.truthDataPath,
    })),
    on(FinetuningActions.setTruthDataError, (state, { error }) => ({
      ...state,
      truthDataError: error,
    })),
    on(FinetuningActions.submitJob, (state) => ({
      ...state,
      submission: {
        ...initialRequestStatus(),
        loading: true,
      },
    })),
    on(FinetuningActions.submitJobSuccess, (state, { message, jobId }) => ({
      ...state,
      submission: {
        loading: false,
        error: null,
        successMessage: message,
        lastJobId: jobId,
      },
    })),
    on(FinetuningActions.submitJobFailure, (state, { error }) => ({
      ...state,
      submission: {
        loading: false,
        error,
        successMessage: null,
        lastJobId: null,
      },
    })),
    on(FinetuningActions.clearStatus, (state) => ({
      ...state,
      submission: initialRequestStatus(),
    })),
  ),
});

export const {
  name: finetuningFeatureKey,
  reducer: finetuningReducer,
  selectFinetuningState,
  selectSelectedModelId,
  selectTruthDataPath,
  selectTruthDataFile,
  selectSubmission,
} = finetuningFeature;
