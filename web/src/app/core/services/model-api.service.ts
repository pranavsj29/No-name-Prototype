import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, of, switchMap } from 'rxjs';

import { API_BASE_URL } from '../config/api.config';
import {
  DeploymentJob,
  DistillationJob,
  FinetuningJob,
  JobSubmissionResult,
  ModelInfo,
  TruthDataFormat,
} from '../models/model.types';

interface ApiJobSubmissionResult {
  job_id: string;
  message: string;
}

interface ApiTruthDataUploadResponse {
  uri: string;
  path: string;
  format: TruthDataFormat;
  filename: string;
  size: number;
}

@Injectable({ providedIn: 'root' })
export class ModelApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = API_BASE_URL;

  getModels(): Observable<ModelInfo[]> {
    return this.http.get<ModelInfo[]>(`${this.baseUrl}/models`);
  }

  submitFinetuning(job: FinetuningJob): Observable<JobSubmissionResult> {
    return this.resolveTruthDataPath(job).pipe(
      switchMap((truthDataPath) =>
        this.http.post<ApiJobSubmissionResult>(`${this.baseUrl}/jobs/finetuning`, {
          model_id: job.modelId,
          truth_data_path: truthDataPath,
          truth_data_format: job.truthDataFormat,
        }),
      ),
      map((result) => this.toSubmissionResult(result)),
    );
  }

  submitDistillation(job: DistillationJob): Observable<JobSubmissionResult> {
    return this.resolveTruthDataPath(job).pipe(
      switchMap((truthDataPath) =>
        this.http.post<ApiJobSubmissionResult>(`${this.baseUrl}/jobs/distillation`, {
          teacher_model_id: job.teacherModelId,
          student_model_id: job.studentModelId,
          truth_data_path: truthDataPath,
          truth_data_format: job.truthDataFormat,
        }),
      ),
      map((result) => this.toSubmissionResult(result)),
    );
  }

  submitDeployment(job: DeploymentJob): Observable<JobSubmissionResult> {
    return this.resolveTruthDataPath(job).pipe(
      switchMap((truthDataPath) =>
        this.http.post<ApiJobSubmissionResult>(`${this.baseUrl}/deployments`, {
          model_id: job.modelId,
          target: job.target,
          truth_data_path: truthDataPath,
          truth_data_format: job.truthDataFormat,
        }),
      ),
      map((result) => this.toSubmissionResult(result)),
    );
  }

  private resolveTruthDataPath(job: {
    truthDataFile: File | null;
    truthDataPath: string;
  }): Observable<string> {
    if (job.truthDataFile) {
      const formData = new FormData();
      formData.append('file', job.truthDataFile);
      return this.http
        .post<ApiTruthDataUploadResponse>(`${this.baseUrl}/uploads/truth-data`, formData)
        .pipe(map((response) => response.path));
    }

    return of(job.truthDataPath.trim());
  }

  private toSubmissionResult(result: ApiJobSubmissionResult): JobSubmissionResult {
    return {
      jobId: result.job_id,
      message: result.message,
    };
  }
}
