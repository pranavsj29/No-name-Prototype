import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, filter, map, of, switchMap, withLatestFrom } from 'rxjs';

import { FinetuningFileStore } from '../../core/services/finetuning-file.store';
import { ModelApiService } from '../../core/services/model-api.service';
import {
  detectTruthDataFormat,
  isSupportedTruthDataSource,
  TRUTH_DATA_UNSUPPORTED_MESSAGE,
} from '../../core/utils/truth-data';
import { ModelsActions } from '../models/models.actions';
import { selectDefaultFinetuningModelId } from '../models/models.selectors';
import { FinetuningActions } from './finetuning.actions';
import { selectSelectedModelId } from './finetuning.reducer';
import { selectFinetuningForm } from './finetuning.selectors';

@Injectable()
export class FinetuningEffects {
  private readonly actions$ = inject(Actions);
  private readonly store = inject(Store);
  private readonly modelApi = inject(ModelApiService);
  private readonly fileStore = inject(FinetuningFileStore);

  initDefaults$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FinetuningActions.init, ModelsActions.loadModelsSuccess),
      withLatestFrom(
        this.store.select(selectSelectedModelId),
        this.store.select(selectDefaultFinetuningModelId),
      ),
      filter(([, selectedModelId, defaultModelId]) => !selectedModelId && !!defaultModelId),
      map(([, , defaultModelId]) => FinetuningActions.setSelectedModelId({ modelId: defaultModelId })),
    ),
  );

  submitJob$ = createEffect(() =>
    this.actions$.pipe(
      ofType(FinetuningActions.submitJob),
      withLatestFrom(this.store.select(selectFinetuningForm)),
      switchMap(([, form]) => {
        const trimmedPath = form.truthDataPath.trim();
        const hasData = form.truthDataFile || trimmedPath;
        const truthDataFormat =
          form.truthDataFile?.format ?? (trimmedPath ? detectTruthDataFormat(trimmedPath) : null);

        if (!form.selectedModelId) {
          return of(FinetuningActions.submitJobFailure({ error: 'Select a model to finetune.' }));
        }

        if (!hasData) {
          return of(
            FinetuningActions.submitJobFailure({ error: 'Provide truth data via upload or path.' }),
          );
        }

        if (!truthDataFormat || (trimmedPath && !isSupportedTruthDataSource(trimmedPath))) {
          return of(FinetuningActions.submitJobFailure({ error: TRUTH_DATA_UNSUPPORTED_MESSAGE }));
        }

        return this.modelApi
          .submitFinetuning({
            modelId: form.selectedModelId,
            truthDataPath: trimmedPath,
            truthDataFile: this.fileStore.consumeFile(),
            truthDataFormat,
          })
          .pipe(
            map((result) =>
              FinetuningActions.submitJobSuccess({
                message: result.message,
                jobId: result.jobId,
              }),
            ),
            catchError(() =>
              of(FinetuningActions.submitJobFailure({ error: 'Failed to submit finetuning job.' })),
            ),
          );
      }),
    ),
  );
}
