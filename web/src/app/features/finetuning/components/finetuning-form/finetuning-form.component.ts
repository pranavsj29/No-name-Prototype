import { AsyncPipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { FinetuningFacade } from '../../../../store/finetuning/finetuning.facade';
import { FormatFilterComponent } from '../../../../shared/components/format-filter/format-filter.component';
import { ModelCardComponent } from '../../../../shared/components/model-card/model-card.component';
import { ModelListComponent } from '../../../../shared/components/model-list/model-list.component';
import { ModelSelectorComponent } from '../../../../shared/components/model-selector/model-selector.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { StatusBannerComponent } from '../../../../shared/components/status-banner/status-banner.component';
import { TruthDataInputComponent } from '../../../../shared/components/truth-data-input/truth-data-input.component';

@Component({
  selector: 'app-finetuning-form',
  imports: [
    AsyncPipe,
    FormsModule,
    PageHeaderComponent,
    FormatFilterComponent,
    ModelSelectorComponent,
    ModelCardComponent,
    ModelListComponent,
    StatusBannerComponent,
    TruthDataInputComponent,
  ],
  templateUrl: './finetuning-form.component.html',
  styleUrl: './finetuning-form.component.css',
})
export class FinetuningFormComponent implements OnInit {
  private readonly facade = inject(FinetuningFacade);

  readonly models$ = this.facade.models$;
  readonly form$ = this.facade.form$;
  readonly selectedModel$ = this.facade.selectedModel$;
  readonly truthDataFormat$ = this.facade.truthDataFormat$;
  readonly truthDataError$ = this.facade.truthDataError$;
  readonly isSubmitting$ = this.facade.isSubmitting$;
  readonly statusMessage$ = this.facade.statusMessage$;
  readonly statusError$ = this.facade.statusError$;

  ngOnInit(): void {
    this.facade.init();
  }

  onModelChange(modelId: string): void {
    this.facade.setSelectedModelId(modelId);
  }

  onTruthDataPathChange(truthDataPath: string): void {
    this.facade.setTruthDataPath(truthDataPath);
  }

  onTruthDataFileSelected(file: File | null): void {
    this.facade.setTruthDataFile(file);
  }

  submit(): void {
    this.facade.submit();
  }
}
