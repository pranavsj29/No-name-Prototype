import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeature, createReducer, on } from '@ngrx/store';

import { ModelInfo } from '../../core/models/model.types';
import { ModelsActions } from './models.actions';

export interface ModelsState extends EntityState<ModelInfo> {
  loading: boolean;
  error: string | null;
  loaded: boolean;
}

export const modelsAdapter = createEntityAdapter<ModelInfo>();

export const initialModelsState: ModelsState = modelsAdapter.getInitialState({
  loading: false,
  error: null,
  loaded: false,
});

export const modelsFeature = createFeature({
  name: 'models',
  reducer: createReducer(
    initialModelsState,
    on(ModelsActions.loadModels, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(ModelsActions.loadModelsSuccess, (state, { models }) =>
      modelsAdapter.setAll(models, {
        ...state,
        loading: false,
        loaded: true,
        error: null,
      }),
    ),
    on(ModelsActions.loadModelsFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),
  ),
});

export const {
  name: modelsFeatureKey,
  reducer: modelsReducer,
  selectModelsState,
  selectLoading,
  selectError,
  selectLoaded,
} = modelsFeature;
