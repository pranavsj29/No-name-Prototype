import { createFeature, createReducer, on } from '@ngrx/store';

import { initialRequestStatus, TruthDataFileMeta } from '../../core/models/model.types';
import { DistillationActions } from './distillation.actions';

export interface DistillationState {
  initialized: boolean;
  teacherModelId: string;
  studentModelId: string;
  truthDataPath: string;
  truthDataFile: TruthDataFileMeta | null;
  truthDataError: string | null;
  submission: ReturnType<typeof initialRequestStatus>;
}

export const initialDistillationState: DistillationState = {
  initialized: false,
  teacherModelId: '',
  studentModelId: '',
  truthDataPath: '',
  truthDataFile: null,
  truthDataError: null,
  submission: initialRequestStatus(),
};

export const distillationFeature = createFeature({
  name: 'distillation',
  reducer: createReducer(
    initialDistillationState,
    on(DistillationActions.init, (state) => ({ ...state, initialized: true })),
    on(DistillationActions.setTeacherModelId, (state, { teacherModelId }) => ({
      ...state,
      teacherModelId,
    })),
    on(DistillationActions.setStudentModelId, (state, { studentModelId }) => ({
      ...state,
      studentModelId,
    })),
    on(DistillationActions.setTruthDataPath, (state, { truthDataPath }) => ({
      ...state,
      truthDataPath,
      truthDataFile: null,
    })),
    on(DistillationActions.setTruthDataFile, (state, { file }) => ({
      ...state,
      truthDataFile: file,
      truthDataPath: file?.name ?? state.truthDataPath,
    })),
    on(DistillationActions.setTruthDataError, (state, { error }) => ({
      ...state,
      truthDataError: error,
    })),
    on(DistillationActions.submitJob, (state) => ({
      ...state,
      submission: {
        ...initialRequestStatus(),
        loading: true,
      },
    })),
    on(DistillationActions.submitJobSuccess, (state, { message, jobId }) => ({
      ...state,
      submission: {
        loading: false,
        error: null,
        successMessage: message,
        lastJobId: jobId,
      },
    })),
    on(DistillationActions.submitJobFailure, (state, { error }) => ({
      ...state,
      submission: {
        loading: false,
        error,
        successMessage: null,
        lastJobId: null,
      },
    })),
    on(DistillationActions.clearStatus, (state) => ({
      ...state,
      submission: initialRequestStatus(),
    })),
  ),
});

export const {
  name: distillationFeatureKey,
  reducer: distillationReducer,
  selectDistillationState,
  selectTeacherModelId,
  selectStudentModelId,
  selectSubmission,
} = distillationFeature;
