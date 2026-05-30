import { EnvironmentProviders, isDevMode } from '@angular/core';
import { provideEffects } from '@ngrx/effects';
import { provideState, provideStore } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';

import { distillationReducer } from './distillation/distillation.reducer';
import { DistillationEffects } from './distillation/distillation.effects';
import { finetuningReducer } from './finetuning/finetuning.reducer';
import { FinetuningEffects } from './finetuning/finetuning.effects';
import { inferencingReducer } from './inferencing/inferencing.reducer';
import { InferencingEffects } from './inferencing/inferencing.effects';
import { modelsReducer } from './models/models.reducer';
import { ModelsEffects } from './models/models.effects';

export function provideAppStore(): EnvironmentProviders[] {
  return [
    provideStore(),
    provideState('models', modelsReducer),
    provideState('finetuning', finetuningReducer),
    provideState('distillation', distillationReducer),
    provideState('inferencing', inferencingReducer),
    provideEffects(ModelsEffects, FinetuningEffects, DistillationEffects, InferencingEffects),
    ...(isDevMode()
      ? [provideStoreDevtools({ maxAge: 25, logOnly: false, autoPause: true })]
      : []),
  ];
}
