import { Component } from '@angular/core';

import { FinetuningFormComponent } from '../components/finetuning-form/finetuning-form.component';

@Component({
  selector: 'app-finetuning-page',
  imports: [FinetuningFormComponent],
  template: `<app-finetuning-form />`,
})
export class FinetuningPageComponent {}
