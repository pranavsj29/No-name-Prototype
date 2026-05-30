import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class DistillationFileStore {
  private pendingFile: File | null = null;

  setFile(file: File | null): void {
    this.pendingFile = file;
  }

  consumeFile(): File | null {
    const file = this.pendingFile;
    this.pendingFile = null;
    return file;
  }
}
