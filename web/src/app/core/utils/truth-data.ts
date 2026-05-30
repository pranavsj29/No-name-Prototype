export type TruthDataFormat = 'text' | 'json' | 'xml';

export const TRUTH_DATA_FORMAT_LABELS: Record<TruthDataFormat, string> = {
  text: 'Text',
  json: 'JSON',
  xml: 'XML',
};

export const TRUTH_DATA_EXTENSIONS: Record<TruthDataFormat, readonly string[]> = {
  text: ['.txt', '.text'],
  json: ['.json', '.jsonl'],
  xml: ['.xml'],
};

export const TRUTH_DATA_ACCEPT = Object.values(TRUTH_DATA_EXTENSIONS).flat().join(',');

export const TRUTH_DATA_FORMAT_HINT = 'Supported truth data: Text (.txt), JSON (.json, .jsonl), XML (.xml)';

export const TRUTH_DATA_UNSUPPORTED_MESSAGE =
  'Truth data must be a text (.txt), JSON (.json, .jsonl), or XML (.xml) file.';

export function truthDataFormatLabel(format: TruthDataFormat): string {
  return TRUTH_DATA_FORMAT_LABELS[format];
}

export function getFileExtension(filename: string): string {
  const normalized = filename.trim().toLowerCase();
  const index = normalized.lastIndexOf('.');
  return index >= 0 ? normalized.slice(index) : '';
}

export function detectTruthDataFormat(source: string): TruthDataFormat | null {
  const extension = getFileExtension(source);

  for (const [format, extensions] of Object.entries(TRUTH_DATA_EXTENSIONS) as [TruthDataFormat, readonly string[]][]) {
    if (extensions.includes(extension)) {
      return format;
    }
  }

  return null;
}

export function isSupportedTruthDataSource(source: string): boolean {
  return detectTruthDataFormat(source) !== null;
}

export function buildTruthDataFileMeta(file: File): { meta: { name: string; size: number; format: TruthDataFormat }; format: TruthDataFormat } | null {
  const format = detectTruthDataFormat(file.name);
  if (!format) {
    return null;
  }

  return {
    format,
    meta: {
      name: file.name,
      size: file.size,
      format,
    },
  };
}
