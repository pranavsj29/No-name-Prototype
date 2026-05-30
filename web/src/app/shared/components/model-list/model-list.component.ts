import { Component, input } from '@angular/core';

import { ModelInfo } from '../../../core/models/model.types';
import { modelFormatLabel } from '../../../core/utils/model-format';

@Component({
  selector: 'app-model-list',
  templateUrl: './model-list.component.html',
  styleUrl: './model-list.component.css',
})
export class ModelListComponent {
  readonly models = input.required<ModelInfo[]>();
  readonly activeModelId = input<string>('');
  readonly title = input('Model list');
  readonly hint = input('Available GGUF and plain models registered with the agent.');

  formatLabel(format: ModelInfo['format']): string {
    return modelFormatLabel(format);
  }
}
