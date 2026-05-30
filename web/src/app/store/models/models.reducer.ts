import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeature, createReducer, on } from '@ngrx/store';

import { ModelFormatFilter, ModelInfo } from '../../core/models/model.types';
import { ModelsActions } from './models.actions';

export interface ModelsState extends EntityState<ModelInfo> {
  loading: boolean;
  error: string | null;
  loaded: boolean;
  formatFilter: ModelFormatFilter;
}

export const modelsAdapter = createEntityAdapter<ModelInfo>();

export const initialModelsState: ModelsState = modelsAdapter.getInitialState({
  loading: false,
  error: null,
  loaded: false,
  formatFilter: 'all',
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
    on(ModelsActions.setFormatFilter, (state, { formatFilter }) => ({
      ...state,
      formatFilter,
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
