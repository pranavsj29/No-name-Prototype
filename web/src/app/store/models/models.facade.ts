import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { filter, take, tap } from 'rxjs';

import { ModelFormatFilter } from '../../core/models/model.types';
import { ModelsActions } from './models.actions';
import {
  selectAllModels,
  selectDefaultDistillationModelIds,
  selectDefaultFinetuningModelId,
  selectDefaultInferencingModelId,
  selectFilteredModels,
  selectFormatFilter,
  selectModelFormatCounts,
  selectModelsLoaded,
  selectModelsLoading,
} from './models.selectors';

@Injectable({ providedIn: 'root' })
export class ModelsFacade {
  private readonly store = inject(Store);

  readonly models$ = this.store.select(selectAllModels);
  readonly filteredModels$ = this.store.select(selectFilteredModels);
  readonly formatFilter$ = this.store.select(selectFormatFilter);
  readonly formatCounts$ = this.store.select(selectModelFormatCounts);
  readonly loading$ = this.store.select(selectModelsLoading);
  readonly loaded$ = this.store.select(selectModelsLoaded);

  loadModelsIfNeeded(): void {
    this.store
      .select(selectModelsLoaded)
      .pipe(
        take(1),
        filter((loaded) => !loaded),
        tap(() => this.store.dispatch(ModelsActions.loadModels())),
      )
      .subscribe();
  }

  setFormatFilter(formatFilter: ModelFormatFilter): void {
    this.store.dispatch(ModelsActions.setFormatFilter({ formatFilter }));
  }

  defaultFinetuningModelId$ = this.store.select(selectDefaultFinetuningModelId);
  defaultDistillationModelIds$ = this.store.select(selectDefaultDistillationModelIds);
  defaultInferencingModelId$ = this.store.select(selectDefaultInferencingModelId);
}
