import { Component, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-upload-zone',
  template: `
    <div class="dropzone" [class.over]="over()"
         (dragover)="$event.preventDefault(); over.set(true)"
         (dragleave)="over.set(false)"
         (drop)="onDrop($event)"
         (click)="fileInput.click()">
      @if (file()) {
        <strong>📄 {{ file()!.name }}</strong>
      } @else {
        <span>Drop your course PDF here, or click to choose</span>
      }
      <input #fileInput type="file" accept="application/pdf" hidden (change)="onPick($event)" />
    </div>
  `,
})
export class UploadZone {
  file = input<File | null>(null);
  picked = output<File>();
  over = signal(false);

  onDrop(e: DragEvent) {
    e.preventDefault();
    this.over.set(false);
    const f = e.dataTransfer?.files[0];
    if (f) this.take(f);
  }

  onPick(e: Event) {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (f) this.take(f);
  }

  private take(f: File) {
    if (f.type !== 'application/pdf') {
      alert('Please choose a PDF file');
      return;
    }
    this.picked.emit(f);
  }
}