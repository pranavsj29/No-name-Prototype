import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { TruthDataFileMeta, TruthDataFormat } from '../../../core/models/model.types';
import {
  TRUTH_DATA_ACCEPT,
  TRUTH_DATA_FORMAT_HINT,
  truthDataFormatLabel,
} from '../../../core/utils/truth-data';

@Component({
  selector: 'app-truth-data-input',
  imports: [FormsModule],
  templateUrl: './truth-data-input.component.html',
  styleUrl: './truth-data-input.component.css',
})
export class TruthDataInputComponent {
  readonly truthDataPath = input('');
  readonly truthDataFile = input<TruthDataFileMeta | null>(null);
  readonly truthDataFormat = input<TruthDataFormat | null>(null);
  readonly truthDataError = input<string | null>(null);
  readonly inputNamePrefix = input('truth');

  readonly pathChange = output<string>();
  readonly fileSelected = output<File | null>();

  readonly truthDataAccept = TRUTH_DATA_ACCEPT;
  readonly truthDataFormatHint = TRUTH_DATA_FORMAT_HINT;

  formatLabel(format: TruthDataFormat): string {
    return truthDataFormatLabel(format);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.fileSelected.emit(input.files?.[0] ?? null);
  }
}
