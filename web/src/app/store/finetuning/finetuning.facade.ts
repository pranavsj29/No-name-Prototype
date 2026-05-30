import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import { FinetuningFileStore } from '../../core/services/finetuning-file.store';
import {
  buildTruthDataFileMeta,
  detectTruthDataFormat,
  isSupportedTruthDataSource,
  TRUTH_DATA_UNSUPPORTED_MESSAGE,
} from '../../core/utils/truth-data';
import { ModelsFacade } from '../models/models.facade';
import { FinetuningActions } from './finetuning.actions';
import {
  selectFinetuningForm,
  selectFinetuningSelectedModel,
  selectFinetuningStatusError,
  selectFinetuningStatusMessage,
  selectFinetuningSubmitting,
  selectFinetuningTruthDataError,
  selectFinetuningTruthDataFormat,
} from './finetuning.selectors';

@Injectable({ providedIn: 'root' })
export class FinetuningFacade {
  private readonly store = inject(Store);
  private readonly modelsFacade = inject(ModelsFacade);
  private readonly fileStore = inject(FinetuningFileStore);

  readonly models$ = this.modelsFacade.filteredModels$;
  readonly form$ = this.store.select(selectFinetuningForm);
  readonly selectedModel$ = this.store.select(selectFinetuningSelectedModel);
  readonly truthDataFormat$ = this.store.select(selectFinetuningTruthDataFormat);
  readonly truthDataError$ = this.store.select(selectFinetuningTruthDataError);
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
    this.fileStore.setFile(null);
    this.store.dispatch(FinetuningActions.setTruthDataPath({ truthDataPath }));

    const trimmed = truthDataPath.trim();
    if (!trimmed) {
      this.store.dispatch(FinetuningActions.setTruthDataError({ error: null }));
      return;
    }

    this.store.dispatch(
      FinetuningActions.setTruthDataError({
        error: isSupportedTruthDataSource(trimmed) ? null : TRUTH_DATA_UNSUPPORTED_MESSAGE,
      }),
    );
  }

  setTruthDataFile(file: File | null): void {
    if (!file) {
      this.fileStore.setFile(null);
      this.store.dispatch(FinetuningActions.setTruthDataFile({ file: null }));
      this.store.dispatch(FinetuningActions.setTruthDataError({ error: null }));
      return;
    }

    const parsed = buildTruthDataFileMeta(file);
    if (!parsed) {
      this.fileStore.setFile(null);
      this.store.dispatch(FinetuningActions.setTruthDataFile({ file: null }));
      this.store.dispatch(FinetuningActions.setTruthDataError({ error: TRUTH_DATA_UNSUPPORTED_MESSAGE }));
      return;
    }

    this.fileStore.setFile(file);
    this.store.dispatch(FinetuningActions.setTruthDataFile({ file: parsed.meta }));
    this.store.dispatch(FinetuningActions.setTruthDataError({ error: null }));
  }

  submit(): void {
    this.store.dispatch(FinetuningActions.clearStatus());
    this.store.dispatch(FinetuningActions.submitJob());
  }
}
