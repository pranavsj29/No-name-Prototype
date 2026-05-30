export interface ModelInfo {
  id: string;
  name: string;
  format: 'gguf' | 'safetensors';
  size: string;
  description: string;
}

export type WorkflowType = 'finetuning' | 'distillation' | 'inferencing';

export type DeploymentTarget = 'azure' | 'local';

export interface TruthDataFileMeta {
  name: string;
  size: number;
}

export interface FinetuningJob {
  modelId: string;
  truthDataFile: File | null;
  truthDataPath: string;
}

export interface DistillationJob {
  teacherModelId: string;
  studentModelId: string;
}

export interface DeploymentJob {
  modelId: string;
  target: DeploymentTarget;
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
