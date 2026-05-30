import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import { DeploymentTarget } from '../../core/models/model.types';
import { InferencingFileStore } from '../../core/services/inferencing-file.store';
import {
  buildTruthDataFileMeta,
  isSupportedTruthDataSource,
  TRUTH_DATA_UNSUPPORTED_MESSAGE,
} from '../../core/utils/truth-data';
import { ModelsFacade } from '../models/models.facade';
import { InferencingActions } from './inferencing.actions';
import {
  selectDeploymentTarget,
  selectInferencingForm,
  selectInferencingSelectedModel,
  selectInferencingStatusError,
  selectInferencingStatusMessage,
  selectInferencingSubmitting,
  selectInferencingTruthDataError,
  selectInferencingTruthDataFormat,
} from './inferencing.selectors';

@Injectable({ providedIn: 'root' })
export class InferencingFacade {
  private readonly store = inject(Store);
  private readonly modelsFacade = inject(ModelsFacade);
  private readonly fileStore = inject(InferencingFileStore);

  readonly models$ = this.modelsFacade.filteredModels$;
  readonly form$ = this.store.select(selectInferencingForm);
  readonly selectedModel$ = this.store.select(selectInferencingSelectedModel);
  readonly deploymentTarget$ = this.store.select(selectDeploymentTarget);
  readonly truthDataFormat$ = this.store.select(selectInferencingTruthDataFormat);
  readonly truthDataError$ = this.store.select(selectInferencingTruthDataError);
  readonly isSubmitting$ = this.store.select(selectInferencingSubmitting);
  readonly statusMessage$ = this.store.select(selectInferencingStatusMessage);
  readonly statusError$ = this.store.select(selectInferencingStatusError);

  init(): void {
    this.modelsFacade.loadModelsIfNeeded();
    this.store.dispatch(InferencingActions.init());
  }

  setSelectedModelId(modelId: string): void {
    this.store.dispatch(InferencingActions.setSelectedModelId({ modelId }));
  }

  setDeploymentTarget(target: DeploymentTarget): void {
    this.store.dispatch(InferencingActions.setDeploymentTarget({ target }));
  }

  setTruthDataPath(truthDataPath: string): void {
    this.fileStore.setFile(null);
    this.store.dispatch(InferencingActions.setTruthDataPath({ truthDataPath }));

    const trimmed = truthDataPath.trim();
    if (!trimmed) {
      this.store.dispatch(InferencingActions.setTruthDataError({ error: null }));
      return;
    }

    this.store.dispatch(
      InferencingActions.setTruthDataError({
        error: isSupportedTruthDataSource(trimmed) ? null : TRUTH_DATA_UNSUPPORTED_MESSAGE,
      }),
    );
  }

  setTruthDataFile(file: File | null): void {
    if (!file) {
      this.fileStore.setFile(null);
      this.store.dispatch(InferencingActions.setTruthDataFile({ file: null }));
      this.store.dispatch(InferencingActions.setTruthDataError({ error: null }));
      return;
    }

    const parsed = buildTruthDataFileMeta(file);
    if (!parsed) {
      this.fileStore.setFile(null);
      this.store.dispatch(InferencingActions.setTruthDataFile({ file: null }));
      this.store.dispatch(InferencingActions.setTruthDataError({ error: TRUTH_DATA_UNSUPPORTED_MESSAGE }));
      return;
    }

    this.fileStore.setFile(file);
    this.store.dispatch(InferencingActions.setTruthDataFile({ file: parsed.meta }));
    this.store.dispatch(InferencingActions.setTruthDataError({ error: null }));
  }

  submit(): void {
    this.store.dispatch(InferencingActions.clearStatus());
    this.store.dispatch(InferencingActions.submitDeployment());
  }
}
