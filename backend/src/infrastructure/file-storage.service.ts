import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import {
  CandidateUploadFile,
  FileStoragePort,
  StoredFile,
} from '../domain/file-storage.port';

const BACKEND_UPLOAD_DIR = path.resolve(process.cwd(), 'uploads/cvs');
const FRONTEND_PUBLIC_FILES_DIR = path.resolve(
  process.cwd(),
  '../frontend/public/files',
);

const mimeToExtension: Record<string, string> = {
  'application/pdf': '.pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    '.docx',
};

const getExtensionFromMimeType = (mimeType: string): string => {
  const extension = mimeToExtension[mimeType];
  if (!extension) {
    throw new Error('Unsupported file type');
  }
  return extension;
};

export class LocalFileStorageService implements FileStoragePort {
  async storeCandidateCV(file: CandidateUploadFile): Promise<StoredFile> {
    const extension = getExtensionFromMimeType(file.mimeType);
    const safeName = `${Date.now()}-${randomUUID()}${extension}`;
    const backendDestination = path.join(BACKEND_UPLOAD_DIR, safeName);

    await mkdir(BACKEND_UPLOAD_DIR, { recursive: true });
    await writeFile(backendDestination, file.buffer);

    if (extension === '.pdf') {
      const frontendDestination = path.join(FRONTEND_PUBLIC_FILES_DIR, safeName);
      await mkdir(FRONTEND_PUBLIC_FILES_DIR, { recursive: true });
      await writeFile(frontendDestination, file.buffer);

      return {
        fileName: safeName,
        backendRelativePath: path.posix.join('uploads', 'cvs', safeName),
        publicPath: path.posix.join('/files', safeName),
      };
    }

    return {
      fileName: safeName,
      backendRelativePath: path.posix.join('uploads', 'cvs', safeName),
      publicPath: null,
    };
  }
}
