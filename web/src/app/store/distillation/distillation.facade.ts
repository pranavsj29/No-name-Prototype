import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import { ModelsFacade } from '../models/models.facade';
import { DistillationActions } from './distillation.actions';
import {
  selectDistillationForm,
  selectDistillationStatusError,
  selectDistillationStatusMessage,
  selectDistillationSubmitting,
  selectStudentModel,
  selectTeacherModel,
} from './distillation.selectors';

@Injectable({ providedIn: 'root' })
export class DistillationFacade {
  private readonly store = inject(Store);
  private readonly modelsFacade = inject(ModelsFacade);

  readonly models$ = this.modelsFacade.models$;
  readonly form$ = this.store.select(selectDistillationForm);
  readonly teacherModel$ = this.store.select(selectTeacherModel);
  readonly studentModel$ = this.store.select(selectStudentModel);
  readonly isSubmitting$ = this.store.select(selectDistillationSubmitting);
  readonly statusMessage$ = this.store.select(selectDistillationStatusMessage);
  readonly statusError$ = this.store.select(selectDistillationStatusError);

  init(): void {
    this.modelsFacade.loadModelsIfNeeded();
    this.store.dispatch(DistillationActions.init());
  }

  setTeacherModelId(teacherModelId: string): void {
    this.store.dispatch(DistillationActions.setTeacherModelId({ teacherModelId }));
  }

  setStudentModelId(studentModelId: string): void {
    this.store.dispatch(DistillationActions.setStudentModelId({ studentModelId }));
  }

  submit(): void {
    this.store.dispatch(DistillationActions.clearStatus());
    this.store.dispatch(DistillationActions.submitJob());
  }
}
