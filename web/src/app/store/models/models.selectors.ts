import { createSelector } from '@ngrx/store';

import { matchesFormatFilter } from '../../core/utils/model-format';
import { modelsAdapter, selectModelsState } from './models.reducer';

export const {
  selectAll: selectAllModels,
  selectEntities: selectModelEntities,
  selectIds: selectModelIds,
} = modelsAdapter.getSelectors(selectModelsState);

export const selectModelsLoaded = createSelector(selectModelsState, (state) => state.loaded);

export const selectModelsLoading = createSelector(selectModelsState, (state) => state.loading);

export const selectModelsError = createSelector(selectModelsState, (state) => state.error);

export const selectFormatFilter = createSelector(selectModelsState, (state) => state.formatFilter);

export const selectFilteredModels = createSelector(selectAllModels, selectFormatFilter, (models, formatFilter) =>
  models.filter((model) => matchesFormatFilter(model.format, formatFilter)),
);

export const selectModelFormatCounts = createSelector(selectAllModels, (models) => ({
  all: models.length,
  gguf: models.filter((model) => model.format === 'gguf').length,
  plain: models.filter((model) => model.format === 'plain').length,
}));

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
