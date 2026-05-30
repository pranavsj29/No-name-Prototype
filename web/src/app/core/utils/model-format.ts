import { ModelFormat, ModelFormatFilter } from '../models/model.types';

export const MODEL_FORMAT_LABELS: Record<ModelFormat, string> = {
  gguf: 'GGUF',
  plain: 'Plain',
};

export const MODEL_FORMAT_FILTERS: { value: ModelFormatFilter; label: string }[] = [
  { value: 'all', label: 'All formats' },
  { value: 'gguf', label: 'GGUF' },
  { value: 'plain', label: 'Plain' },
];

export function modelFormatLabel(format: ModelFormat): string {
  return MODEL_FORMAT_LABELS[format];
}

export function matchesFormatFilter(format: ModelFormat, filter: ModelFormatFilter): boolean {
  return filter === 'all' || format === filter;
}
