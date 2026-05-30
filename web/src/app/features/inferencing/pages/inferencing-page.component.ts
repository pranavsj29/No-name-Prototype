import { Component } from '@angular/core';

import { InferencingFormComponent } from '../components/inferencing-form/inferencing-form.component';

@Component({
  selector: 'app-inferencing-page',
  imports: [InferencingFormComponent],
  template: `<app-inferencing-form />`,
})
export class InferencingPageComponent {}
