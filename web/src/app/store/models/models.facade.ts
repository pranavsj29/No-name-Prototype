import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { filter, take, tap } from 'rxjs';

import { ModelsActions } from './models.actions';
import {
  selectAllModels,
  selectDefaultDistillationModelIds,
  selectDefaultFinetuningModelId,
  selectDefaultInferencingModelId,
  selectModelsLoaded,
  selectModelsLoading,
} from './models.selectors';

@Injectable({ providedIn: 'root' })
export class ModelsFacade {
  private readonly store = inject(Store);

  readonly models$ = this.store.select(selectAllModels);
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

  defaultFinetuningModelId$ = this.store.select(selectDefaultFinetuningModelId);
  defaultDistillationModelIds$ = this.store.select(selectDefaultDistillationModelIds);
  defaultInferencingModelId$ = this.store.select(selectDefaultInferencingModelId);
}
