import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';

import { DistillationFileStore } from '../../core/services/distillation-file.store';
import {
  buildTruthDataFileMeta,
  isSupportedTruthDataSource,
  TRUTH_DATA_UNSUPPORTED_MESSAGE,
} from '../../core/utils/truth-data';
import { ModelsFacade } from '../models/models.facade';
import { DistillationActions } from './distillation.actions';
import {
  selectDistillationForm,
  selectDistillationStatusError,
  selectDistillationStatusMessage,
  selectDistillationSubmitting,
  selectDistillationTruthDataError,
  selectDistillationTruthDataFormat,
  selectStudentModel,
  selectTeacherModel,
} from './distillation.selectors';

@Injectable({ providedIn: 'root' })
export class DistillationFacade {
  private readonly store = inject(Store);
  private readonly modelsFacade = inject(ModelsFacade);
  private readonly fileStore = inject(DistillationFileStore);

  readonly models$ = this.modelsFacade.filteredModels$;
  readonly form$ = this.store.select(selectDistillationForm);
  readonly teacherModel$ = this.store.select(selectTeacherModel);
  readonly studentModel$ = this.store.select(selectStudentModel);
  readonly truthDataFormat$ = this.store.select(selectDistillationTruthDataFormat);
  readonly truthDataError$ = this.store.select(selectDistillationTruthDataError);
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

  setTruthDataPath(truthDataPath: string): void {
    this.fileStore.setFile(null);
    this.store.dispatch(DistillationActions.setTruthDataPath({ truthDataPath }));

    const trimmed = truthDataPath.trim();
    if (!trimmed) {
      this.store.dispatch(DistillationActions.setTruthDataError({ error: null }));
      return;
    }

    this.store.dispatch(
      DistillationActions.setTruthDataError({
        error: isSupportedTruthDataSource(trimmed) ? null : TRUTH_DATA_UNSUPPORTED_MESSAGE,
      }),
    );
  }

  setTruthDataFile(file: File | null): void {
    if (!file) {
      this.fileStore.setFile(null);
      this.store.dispatch(DistillationActions.setTruthDataFile({ file: null }));
      this.store.dispatch(DistillationActions.setTruthDataError({ error: null }));
      return;
    }

    const parsed = buildTruthDataFileMeta(file);
    if (!parsed) {
      this.fileStore.setFile(null);
      this.store.dispatch(DistillationActions.setTruthDataFile({ file: null }));
      this.store.dispatch(DistillationActions.setTruthDataError({ error: TRUTH_DATA_UNSUPPORTED_MESSAGE }));
      return;
    }

    this.fileStore.setFile(file);
    this.store.dispatch(DistillationActions.setTruthDataFile({ file: parsed.meta }));
    this.store.dispatch(DistillationActions.setTruthDataError({ error: null }));
  }

  submit(): void {
    this.store.dispatch(DistillationActions.clearStatus());
    this.store.dispatch(DistillationActions.submitJob());
  }
}
