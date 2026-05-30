import { AsyncPipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { DistillationFacade } from '../../../../store/distillation/distillation.facade';
import { FormatFilterComponent } from '../../../../shared/components/format-filter/format-filter.component';
import { ModelCardComponent } from '../../../../shared/components/model-card/model-card.component';
import { ModelSelectorComponent } from '../../../../shared/components/model-selector/model-selector.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header.component';
import { StatusBannerComponent } from '../../../../shared/components/status-banner/status-banner.component';
import { TruthDataInputComponent } from '../../../../shared/components/truth-data-input/truth-data-input.component';

@Component({
  selector: 'app-distillation-form',
  imports: [
    AsyncPipe,
    FormsModule,
    PageHeaderComponent,
    FormatFilterComponent,
    ModelSelectorComponent,
    ModelCardComponent,
    StatusBannerComponent,
    TruthDataInputComponent,
  ],
  templateUrl: './distillation-form.component.html',
  styleUrl: './distillation-form.component.css',
})
export class DistillationFormComponent implements OnInit {
  private readonly facade = inject(DistillationFacade);

  readonly models$ = this.facade.models$;
  readonly form$ = this.facade.form$;
  readonly teacherModel$ = this.facade.teacherModel$;
  readonly studentModel$ = this.facade.studentModel$;
  readonly truthDataFormat$ = this.facade.truthDataFormat$;
  readonly truthDataError$ = this.facade.truthDataError$;
  readonly isSubmitting$ = this.facade.isSubmitting$;
  readonly statusMessage$ = this.facade.statusMessage$;
  readonly statusError$ = this.facade.statusError$;

  ngOnInit(): void {
    this.facade.init();
  }

  onTeacherChange(teacherModelId: string): void {
    this.facade.setTeacherModelId(teacherModelId);
  }

  onStudentChange(studentModelId: string): void {
    this.facade.setStudentModelId(studentModelId);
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
