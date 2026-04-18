export interface CandidateUploadFile {
  originalName: string;
  mimeType: string;
  size: number;
  buffer: Buffer;
}

export interface StoredFile {
  fileName: string;
  backendRelativePath: string;
  publicPath: string | null;
}

export interface FileStoragePort {
  storeCandidateCV(file: CandidateUploadFile): Promise<StoredFile>;
}
