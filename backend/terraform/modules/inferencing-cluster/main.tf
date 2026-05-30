variable "client_id" {
  type        = string
  description = "Client identifier for isolated cluster provisioning."
}

variable "job_id" {
  type        = string
  description = "Job identifier used for this Terraform workspace."
}

variable "workflow" {
  type        = string
  description = "Workflow type: inferencing."
  default     = "inferencing"
}

variable "truth_data_path" {
  type        = string
  description = "URI or path to truth data in object storage."
  default     = ""
}

variable "truth_data_format" {
  type        = string
  description = "Truth data format: text, json, or xml."
  default     = ""
}

output "cluster_name" {
  value = "inferencing-${var.client_id}-${var.job_id}"
}

output "cluster_endpoint" {
  value = "https://inferencing.${var.client_id}.internal/deployments/${var.job_id}"
}
