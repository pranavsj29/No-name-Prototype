import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';

import { ModelFormatFilter } from '../../../core/models/model.types';
import { MODEL_FORMAT_FILTERS } from '../../../core/utils/model-format';
import { ModelsFacade } from '../../../store/models/models.facade';

@Component({
  selector: 'app-format-filter',
  imports: [AsyncPipe],
  templateUrl: './format-filter.component.html',
  styleUrl: './format-filter.component.css',
})
export class FormatFilterComponent {
  private readonly modelsFacade = inject(ModelsFacade);

  readonly filters = MODEL_FORMAT_FILTERS;
  readonly formatFilter$ = this.modelsFacade.formatFilter$;
  readonly formatCounts$ = this.modelsFacade.formatCounts$;

  setFilter(formatFilter: ModelFormatFilter): void {
    this.modelsFacade.setFormatFilter(formatFilter);
  }

  countFor(value: ModelFormatFilter, counts: { all: number; gguf: number; plain: number }): number {
    return counts[value];
  }
}
