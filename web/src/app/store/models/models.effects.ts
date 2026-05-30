import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';

import { ModelApiService } from '../../core/services/model-api.service';
import { ModelsActions } from './models.actions';

@Injectable()
export class ModelsEffects {
  private readonly actions$ = inject(Actions);
  private readonly modelApi = inject(ModelApiService);

  loadModels$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ModelsActions.loadModels),
      switchMap(() =>
        this.modelApi.getModels().pipe(
          map((models) => ModelsActions.loadModelsSuccess({ models })),
          catchError(() =>
            of(ModelsActions.loadModelsFailure({ error: 'Failed to load model catalog.' })),
          ),
        ),
      ),
    ),
  );
}
