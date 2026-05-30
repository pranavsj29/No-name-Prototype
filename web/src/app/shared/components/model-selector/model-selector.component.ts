import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ModelInfo } from '../../../core/models/model.types';
import { modelFormatLabel } from '../../../core/utils/model-format';

@Component({
  selector: 'app-model-selector',
  imports: [FormsModule],
  template: `
    <label class="field">
      <span>{{ label() }}</span>
      <select [ngModel]="selectedId()" (ngModelChange)="selectedIdChange.emit($event)" [name]="name()">
        @for (model of models(); track model.id) {
          <option [value]="model.id">{{ optionLabel(model) }}</option>
        }
      </select>
    </label>
  `,
})
export class ModelSelectorComponent {
  readonly label = input.required<string>();
  readonly name = input.required<string>();
  readonly models = input.required<ModelInfo[]>();
  readonly selectedId = input.required<string>();
  readonly showFormat = input(true);

  readonly selectedIdChange = output<string>();

  optionLabel(model: ModelInfo): string {
    return this.showFormat() ? `${model.name} (${modelFormatLabel(model.format)})` : model.name;
  }
}
