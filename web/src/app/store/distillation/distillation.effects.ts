import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, filter, map, of, switchMap, withLatestFrom } from 'rxjs';

import { ModelApiService } from '../../core/services/model-api.service';
import { ModelsActions } from '../models/models.actions';
import { selectDefaultDistillationModelIds } from '../models/models.selectors';
import { DistillationActions } from './distillation.actions';
import { selectDistillationForm, selectDistillationNeedsDefaults } from './distillation.selectors';

@Injectable()
export class DistillationEffects {
  private readonly actions$ = inject(Actions);
  private readonly store = inject(Store);
  private readonly modelApi = inject(ModelApiService);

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

        return this.modelApi
          .submitDistillation({
            teacherModelId: form.teacherModelId,
            studentModelId: form.studentModelId,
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
