import { Component, input } from '@angular/core';

import { ModelInfo } from '../../../core/models/model.types';

@Component({
  selector: 'app-model-list',
  templateUrl: './model-list.component.html',
  styleUrl: './model-list.component.css',
})
export class ModelListComponent {
  readonly models = input.required<ModelInfo[]>();
  readonly activeModelId = input<string>('');
  readonly title = input('Model list');
  readonly hint = input('Available GGUF models registered with the agent.');
}
