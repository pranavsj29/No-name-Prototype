import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, filter, map, of, switchMap, withLatestFrom } from 'rxjs';

import { InferencingFileStore } from '../../core/services/inferencing-file.store';
import { ModelApiService } from '../../core/services/model-api.service';
import {
  detectTruthDataFormat,
  isSupportedTruthDataSource,
  TRUTH_DATA_UNSUPPORTED_MESSAGE,
} from '../../core/utils/truth-data';
import { ModelsActions } from '../models/models.actions';
import { selectDefaultInferencingModelId } from '../models/models.selectors';
import { InferencingActions } from './inferencing.actions';
import { selectInferencingForm, selectInferencingNeedsDefaultModel } from './inferencing.selectors';

@Injectable()
export class InferencingEffects {
  private readonly actions$ = inject(Actions);
  private readonly store = inject(Store);
  private readonly modelApi = inject(ModelApiService);
  private readonly fileStore = inject(InferencingFileStore);

  initDefaults$ = createEffect(() =>
    this.actions$.pipe(
      ofType(InferencingActions.init, ModelsActions.loadModelsSuccess),
      withLatestFrom(
        this.store.select(selectInferencingNeedsDefaultModel),
        this.store.select(selectDefaultInferencingModelId),
      ),
      filter(([, needsDefault, defaultModelId]) => needsDefault && !!defaultModelId),
      map(([, , defaultModelId]) => InferencingActions.setSelectedModelId({ modelId: defaultModelId })),
    ),
  );

  submitDeployment$ = createEffect(() =>
    this.actions$.pipe(
      ofType(InferencingActions.submitDeployment),
      withLatestFrom(this.store.select(selectInferencingForm)),
      switchMap(([, form]) => {
        const trimmedPath = form.truthDataPath.trim();
        const hasData = form.truthDataFile || trimmedPath;
        const truthDataFormat =
          form.truthDataFile?.format ?? (trimmedPath ? detectTruthDataFormat(trimmedPath) : null);

        if (!form.selectedModelId) {
          return of(
            InferencingActions.submitDeploymentFailure({ error: 'Select a model to deploy.' }),
          );
        }

        if (!hasData) {
          return of(
            InferencingActions.submitDeploymentFailure({ error: 'Provide truth data via upload or path.' }),
          );
        }

        if (!truthDataFormat || (trimmedPath && !isSupportedTruthDataSource(trimmedPath))) {
          return of(InferencingActions.submitDeploymentFailure({ error: TRUTH_DATA_UNSUPPORTED_MESSAGE }));
        }

        return this.modelApi
          .submitDeployment({
            modelId: form.selectedModelId,
            target: form.deploymentTarget,
            truthDataPath: trimmedPath,
            truthDataFile: this.fileStore.consumeFile(),
            truthDataFormat,
          })
          .pipe(
            map((result) =>
              InferencingActions.submitDeploymentSuccess({
                message: result.message,
                jobId: result.jobId,
              }),
            ),
            catchError(() =>
              of(InferencingActions.submitDeploymentFailure({ error: 'Failed to start deployment.' })),
            ),
          );
      }),
    ),
  );
}
