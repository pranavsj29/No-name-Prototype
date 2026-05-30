import { createSelector } from '@ngrx/store';

import { modelsAdapter, selectModelsState } from './models.reducer';

export const {
  selectAll: selectAllModels,
  selectEntities: selectModelEntities,
  selectIds: selectModelIds,
} = modelsAdapter.getSelectors(selectModelsState);

export const selectModelsLoaded = createSelector(selectModelsState, (state) => state.loaded);

export const selectModelsLoading = createSelector(selectModelsState, (state) => state.loading);

export const selectModelsError = createSelector(selectModelsState, (state) => state.error);

export const selectModelById = (modelId: string) =>
  createSelector(selectModelEntities, (entities) => entities[modelId] ?? null);

export const selectDefaultFinetuningModelId = createSelector(selectAllModels, (models) => models[0]?.id ?? '');

export const selectDefaultDistillationModelIds = createSelector(selectAllModels, (models) => ({
  teacherModelId: models[0]?.id ?? '',
  studentModelId: models[2]?.id ?? models[1]?.id ?? '',
}));

export const selectDefaultInferencingModelId = createSelector(
  selectAllModels,
  (models) => models.find((model) => model.id.includes('finetuned'))?.id ?? models[0]?.id ?? '',
);
