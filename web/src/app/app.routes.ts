import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'finetuning' },
  {
    path: 'finetuning',
    loadComponent: () =>
      import('./features/finetuning/pages/finetuning-page.component').then((m) => m.FinetuningPageComponent),
  },
  {
    path: 'distillation',
    loadComponent: () =>
      import('./features/distillation/pages/distillation-page.component').then((m) => m.DistillationPageComponent),
  },
  {
    path: 'inferencing',
    loadComponent: () =>
      import('./features/inferencing/pages/inferencing-page.component').then((m) => m.InferencingPageComponent),
  },
  { path: '**', redirectTo: 'finetuning' },
];
