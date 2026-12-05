import { Component, input, output, signal } from '@angular/core';
import { TPipe } from '../../core/t.pipe';
@Component({
  imports: [TPipe],
  selector: 'app-upload-zone',
  styleUrl: './upload-zone.css',
  templateUrl: './upload-zone.html',
})
export class UploadZone {
  file = input<File | null>(null);
  picked = output<File>();
  dragging = signal(false);
  error = signal('');

  onFileSelected(event: Event) {
    const target = event.target;
    if (target instanceof HTMLInputElement) {
      this.selectFile(target.files?.[0]);
      target.value = '';
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.dragging.set(true);
  }

  onDragLeave() {
    this.dragging.set(false);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.dragging.set(false);
    this.selectFile(event.dataTransfer?.files[0]);
  }

  private selectFile(file: File | undefined) {
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      this.error.set('Please select a PDF file.');
      return;
    }

    this.error.set('upload.errorPdf');
    this.picked.emit(file);
  }
}
