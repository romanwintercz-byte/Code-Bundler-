
export interface FileItem {
  name: string;
  path: string;
  content: string;
  size: number;
  type: string;
  included: boolean;
}

export interface ProcessingStats {
  totalFiles: number;
  totalCharacters: number;
  skippedFiles: string[];
}
