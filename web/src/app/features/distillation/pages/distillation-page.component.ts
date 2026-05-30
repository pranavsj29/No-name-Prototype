import { Component } from '@angular/core';

import { DistillationFormComponent } from '../components/distillation-form/distillation-form.component';

@Component({
  selector: 'app-distillation-page',
  imports: [DistillationFormComponent],
  template: `<app-distillation-form />`,
})
export class DistillationPageComponent {}
