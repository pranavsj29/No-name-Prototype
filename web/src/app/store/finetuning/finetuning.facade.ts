import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import { TruthDataFileMeta } from '../../core/models/model.types';
import { FinetuningFileStore } from '../../core/services/finetuning-file.store';
import { ModelsFacade } from '../models/models.facade';
import { FinetuningActions } from './finetuning.actions';
import {
  selectFinetuningForm,
  selectFinetuningSelectedModel,
  selectFinetuningStatusError,
  selectFinetuningStatusMessage,
  selectFinetuningSubmitting,
} from './finetuning.selectors';

@Injectable({ providedIn: 'root' })
export class FinetuningFacade {
  private readonly store = inject(Store);
  private readonly modelsFacade = inject(ModelsFacade);
  private readonly fileStore = inject(FinetuningFileStore);

  readonly models$ = this.modelsFacade.models$;
  readonly form$ = this.store.select(selectFinetuningForm);
  readonly selectedModel$ = this.store.select(selectFinetuningSelectedModel);
  readonly isSubmitting$ = this.store.select(selectFinetuningSubmitting);
  readonly statusMessage$ = this.store.select(selectFinetuningStatusMessage);
  readonly statusError$ = this.store.select(selectFinetuningStatusError);

  init(): void {
    this.modelsFacade.loadModelsIfNeeded();
    this.store.dispatch(FinetuningActions.init());
  }

  setSelectedModelId(modelId: string): void {
    this.store.dispatch(FinetuningActions.setSelectedModelId({ modelId }));
  }

  setTruthDataPath(truthDataPath: string): void {
    this.store.dispatch(FinetuningActions.setTruthDataPath({ truthDataPath }));
  }

  setTruthDataFile(file: File | null): void {
    this.fileStore.setFile(file);

    const meta: TruthDataFileMeta | null = file
      ? { name: file.name, size: file.size }
      : null;

    this.store.dispatch(FinetuningActions.setTruthDataFile({ file: meta }));
  }

  submit(): void {
    this.store.dispatch(FinetuningActions.clearStatus());
    this.store.dispatch(FinetuningActions.submitJob());
  }
}
