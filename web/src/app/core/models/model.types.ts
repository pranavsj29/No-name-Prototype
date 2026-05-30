export type ModelFormat = 'gguf' | 'plain';

export type ModelFormatFilter = 'all' | ModelFormat;

export interface ModelInfo {
  id: string;
  name: string;
  format: ModelFormat;
  size: string;
  description: string;
}

export type WorkflowType = 'finetuning' | 'distillation' | 'inferencing';

export type DeploymentTarget = 'azure' | 'local';

export type TruthDataFormat = 'text' | 'json' | 'xml';

export interface TruthDataFileMeta {
  name: string;
  size: number;
  format: TruthDataFormat;
}

export interface FinetuningJob {
  modelId: string;
  truthDataFile: File | null;
  truthDataPath: string;
  truthDataFormat: TruthDataFormat | null;
}

export interface DistillationJob {
  teacherModelId: string;
  studentModelId: string;
  truthDataFile: File | null;
  truthDataPath: string;
  truthDataFormat: TruthDataFormat | null;
}

export interface DeploymentJob {
  modelId: string;
  target: DeploymentTarget;
  truthDataFile: File | null;
  truthDataPath: string;
  truthDataFormat: TruthDataFormat | null;
}

export interface JobSubmissionResult {
  jobId: string;
  message: string;
}

export interface RequestStatus {
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  lastJobId: string | null;
}

export const initialRequestStatus = (): RequestStatus => ({
  loading: false,
  error: null,
  successMessage: null,
  lastJobId: null,
});
