import { Component, input } from '@angular/core';

import { ModelInfo } from '../../../core/models/model.types';
import { modelFormatLabel } from '../../../core/utils/model-format';

@Component({
  selector: 'app-model-card',
  templateUrl: './model-card.component.html',
  styleUrl: './model-card.component.css',
})
export class ModelCardComponent {
  readonly model = input.required<ModelInfo>();
  readonly variant = input<'default' | 'teacher' | 'student'>('default');

  formatLabel(format: ModelInfo['format']): string {
    return modelFormatLabel(format);
  }
}
