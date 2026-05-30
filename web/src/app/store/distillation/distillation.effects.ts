import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, filter, map, of, switchMap, withLatestFrom } from 'rxjs';

import { DistillationFileStore } from '../../core/services/distillation-file.store';
import { ModelApiService } from '../../core/services/model-api.service';
import {
  detectTruthDataFormat,
  isSupportedTruthDataSource,
  TRUTH_DATA_UNSUPPORTED_MESSAGE,
} from '../../core/utils/truth-data';
import { ModelsActions } from '../models/models.actions';
import { selectDefaultDistillationModelIds } from '../models/models.selectors';
import { DistillationActions } from './distillation.actions';
import { selectDistillationForm, selectDistillationNeedsDefaults } from './distillation.selectors';

@Injectable()
export class DistillationEffects {
  private readonly actions$ = inject(Actions);
  private readonly store = inject(Store);
  private readonly modelApi = inject(ModelApiService);
  private readonly fileStore = inject(DistillationFileStore);

  initDefaults$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistillationActions.init, ModelsActions.loadModelsSuccess),
      withLatestFrom(
        this.store.select(selectDistillationNeedsDefaults),
        this.store.select(selectDefaultDistillationModelIds),
      ),
      filter(([, needsDefaults]) => needsDefaults),
      switchMap(([, , defaults]) => [
        DistillationActions.setTeacherModelId({ teacherModelId: defaults.teacherModelId }),
        DistillationActions.setStudentModelId({ studentModelId: defaults.studentModelId }),
      ]),
    ),
  );

  submitJob$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistillationActions.submitJob),
      withLatestFrom(this.store.select(selectDistillationForm)),
      switchMap(([, form]) => {
        const trimmedPath = form.truthDataPath.trim();
        const hasData = form.truthDataFile || trimmedPath;
        const truthDataFormat =
          form.truthDataFile?.format ?? (trimmedPath ? detectTruthDataFormat(trimmedPath) : null);

        if (!form.teacherModelId || !form.studentModelId) {
          return of(
            DistillationActions.submitJobFailure({ error: 'Select both teacher and student models.' }),
          );
        }

        if (form.teacherModelId === form.studentModelId) {
          return of(
            DistillationActions.submitJobFailure({
              error: 'Teacher and student models must be different.',
            }),
          );
        }

        if (!hasData) {
          return of(
            DistillationActions.submitJobFailure({ error: 'Provide truth data via upload or path.' }),
          );
        }

        if (!truthDataFormat || (trimmedPath && !isSupportedTruthDataSource(trimmedPath))) {
          return of(DistillationActions.submitJobFailure({ error: TRUTH_DATA_UNSUPPORTED_MESSAGE }));
        }

        return this.modelApi
          .submitDistillation({
            teacherModelId: form.teacherModelId,
            studentModelId: form.studentModelId,
            truthDataPath: trimmedPath,
            truthDataFile: this.fileStore.consumeFile(),
            truthDataFormat,
          })
          .pipe(
            map((result) =>
              DistillationActions.submitJobSuccess({
                message: result.message,
                jobId: result.jobId,
              }),
            ),
            catchError(() =>
              of(DistillationActions.submitJobFailure({ error: 'Failed to submit distillation job.' })),
            ),
          );
      }),
    ),
  );
}
