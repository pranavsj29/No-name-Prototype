import { createFeature, createReducer, on } from '@ngrx/store';

import { DeploymentTarget, initialRequestStatus } from '../../core/models/model.types';
import { InferencingActions } from './inferencing.actions';

export interface InferencingState {
  initialized: boolean;
  selectedModelId: string;
  deploymentTarget: DeploymentTarget;
  submission: ReturnType<typeof initialRequestStatus>;
}

export const initialInferencingState: InferencingState = {
  initialized: false,
  selectedModelId: '',
  deploymentTarget: 'azure',
  submission: initialRequestStatus(),
};

export const inferencingFeature = createFeature({
  name: 'inferencing',
  reducer: createReducer(
    initialInferencingState,
    on(InferencingActions.init, (state) => ({ ...state, initialized: true })),
    on(InferencingActions.setSelectedModelId, (state, { modelId }) => ({
      ...state,
      selectedModelId: modelId,
    })),
    on(InferencingActions.setDeploymentTarget, (state, { target }) => ({
      ...state,
      deploymentTarget: target,
    })),
    on(InferencingActions.submitDeployment, (state) => ({
      ...state,
      submission: {
        ...initialRequestStatus(),
        loading: true,
      },
    })),
    on(InferencingActions.submitDeploymentSuccess, (state, { message, jobId }) => ({
      ...state,
      submission: {
        loading: false,
        error: null,
        successMessage: message,
        lastJobId: jobId,
      },
    })),
    on(InferencingActions.submitDeploymentFailure, (state, { error }) => ({
      ...state,
      submission: {
        loading: false,
        error,
        successMessage: null,
        lastJobId: null,
      },
    })),
    on(InferencingActions.clearStatus, (state) => ({
      ...state,
      submission: initialRequestStatus(),
    })),
  ),
});

export const {
  name: inferencingFeatureKey,
  reducer: inferencingReducer,
  selectInferencingState,
  selectSelectedModelId,
  selectDeploymentTarget,
  selectSubmission,
} = inferencingFeature;
