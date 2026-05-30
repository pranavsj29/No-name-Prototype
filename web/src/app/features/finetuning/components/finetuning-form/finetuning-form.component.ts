import { AsyncPipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { FinetuningFacade } from '../../../../store/finetuning/finetuning.facade';
import { ModelCardComponent } from '../../../../shared/components/model-card/model-card.component';
import { ModelListComponent } from '../../../../shared/components/model-list/model-list.component';
import { ModelSelectorComponent } from '../../../../shared/components/model-selector/model-selector.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { StatusBannerComponent } from '../../../../shared/components/status-banner/status-banner.component';

@Component({
  selector: 'app-finetuning-form',
  imports: [
    AsyncPipe,
    FormsModule,
    PageHeaderComponent,
    ModelSelectorComponent,
    ModelCardComponent,
    ModelListComponent,
    StatusBannerComponent,
  ],
  templateUrl: './finetuning-form.component.html',
  styleUrl: './finetuning-form.component.css',
})
export class FinetuningFormComponent implements OnInit {
  private readonly facade = inject(FinetuningFacade);

  readonly models$ = this.facade.models$;
  readonly form$ = this.facade.form$;
  readonly selectedModel$ = this.facade.selectedModel$;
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

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.facade.setTruthDataFile(input.files?.[0] ?? null);
  }

  submit(): void {
    this.facade.submit();
  }
}
