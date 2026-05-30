import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import { DeploymentTarget } from '../../core/models/model.types';
import { ModelsFacade } from '../models/models.facade';
import { InferencingActions } from './inferencing.actions';
import {
  selectDeploymentTarget,
  selectInferencingForm,
  selectInferencingSelectedModel,
  selectInferencingStatusError,
  selectInferencingStatusMessage,
  selectInferencingSubmitting,
} from './inferencing.selectors';

@Injectable({ providedIn: 'root' })
export class InferencingFacade {
  private readonly store = inject(Store);
  private readonly modelsFacade = inject(ModelsFacade);

  readonly models$ = this.modelsFacade.models$;
  readonly form$ = this.store.select(selectInferencingForm);
  readonly selectedModel$ = this.store.select(selectInferencingSelectedModel);
  readonly deploymentTarget$ = this.store.select(selectDeploymentTarget);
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

  submit(): void {
    this.store.dispatch(InferencingActions.clearStatus());
    this.store.dispatch(InferencingActions.submitDeployment());
  }
}
