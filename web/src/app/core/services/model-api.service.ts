import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';

import {
  DeploymentJob,
  DistillationJob,
  FinetuningJob,
  JobSubmissionResult,
  ModelInfo,
} from '../models/model.types';

@Injectable({ providedIn: 'root' })
export class ModelApiService {
  private readonly models: ModelInfo[] = [
    {
      id: 'llama-3-8b',
      name: 'Llama 3 8B',
      format: 'gguf',
      size: '4.7 GB',
      description: 'General-purpose base model for finetuning and distillation.',
    },
    {
      id: 'mistral-7b',
      name: 'Mistral 7B',
      format: 'gguf',
      size: '4.1 GB',
      description: 'Efficient instruction-tuned model suitable as a teacher.',
    },
    {
      id: 'phi-3-mini',
      name: 'Phi-3 Mini',
      format: 'gguf',
      size: '2.3 GB',
      description: 'Compact student model for distillation workflows.',
    },
    {
      id: 'qwen-2-7b',
      name: 'Qwen 2 7B',
      format: 'gguf',
      size: '4.4 GB',
      description: 'Multilingual base model with strong reasoning.',
    },
    {
      id: 'gemma-2b',
      name: 'Gemma 2B',
      format: 'gguf',
      size: '1.4 GB',
      description: 'Lightweight student candidate for edge deployment.',
    },
    {
      id: 'custom-finetuned-v1',
      name: 'Custom Finetuned v1',
      format: 'gguf',
      size: '4.7 GB',
      description: 'Previously finetuned model ready for inferencing.',
    },
  ];

  getModels(): Observable<ModelInfo[]> {
    return of(this.models).pipe(delay(200));
  }

  submitFinetuning(job: FinetuningJob): Observable<JobSubmissionResult> {
    const model = this.models.find((entry) => entry.id === job.modelId);
    return of({
      jobId: `ft-${Date.now()}`,
      message: `Finetuning job queued for ${model?.name ?? job.modelId} via Python Docker.`,
    }).pipe(delay(600));
  }

  submitDistillation(job: DistillationJob): Observable<JobSubmissionResult> {
    const teacher = this.models.find((entry) => entry.id === job.teacherModelId);
    const student = this.models.find((entry) => entry.id === job.studentModelId);
    return of({
      jobId: `dist-${Date.now()}`,
      message: `Distillation queued: ${teacher?.name ?? job.teacherModelId} → ${student?.name ?? job.studentModelId}.`,
    }).pipe(delay(600));
  }

  submitDeployment(job: DeploymentJob): Observable<JobSubmissionResult> {
    const model = this.models.find((entry) => entry.id === job.modelId);
    const targetLabel = job.target === 'azure' ? 'Azure (Terraform)' : 'Local (Docker Compose)';
    return of({
      jobId: `dep-${Date.now()}`,
      message: `Deployment started for ${model?.name ?? job.modelId} on ${targetLabel}.`,
    }).pipe(delay(600));
  }
}
