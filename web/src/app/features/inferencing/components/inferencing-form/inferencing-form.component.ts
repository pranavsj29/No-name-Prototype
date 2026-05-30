import { AsyncPipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { DeploymentTarget } from '../../../../core/models/model.types';
import { InferencingFacade } from '../../../../store/inferencing/inferencing.facade';
import { ModelCardComponent } from '../../../../shared/components/model-card/model-card.component';
import { ModelSelectorComponent } from '../../../../shared/components/model-selector/model-selector.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { StatusBannerComponent } from '../../../../shared/components/status-banner/status-banner.component';
import { PipelinePanelComponent } from '../pipeline-panel/pipeline-panel.component';

@Component({
  selector: 'app-inferencing-form',
  imports: [
    AsyncPipe,
    FormsModule,
    PageHeaderComponent,
    ModelSelectorComponent,
    ModelCardComponent,
    StatusBannerComponent,
    PipelinePanelComponent,
  ],
  templateUrl: './inferencing-form.component.html',
  styleUrl: './inferencing-form.component.css',
})
export class InferencingFormComponent implements OnInit {
  private readonly facade = inject(InferencingFacade);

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

  onTargetChange(target: DeploymentTarget): void {
    this.facade.setDeploymentTarget(target);
  }

  submit(): void {
    this.facade.submit();
  }
}
