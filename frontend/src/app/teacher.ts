import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { interval } from 'rxjs';
import { Api } from './api';
import { Session } from './session';
import { Quiz } from './models';
import { UploadZone } from './upload-zone';
import { QuizCard } from './quiz-card';

@Component({
  selector: 'app-teacher',
  imports: [FormsModule, UploadZone, QuizCard],
  template: `
    <div class="page">
      <div class="row">
        <h2>Teacher space</h2>
        <button class="secondary" (click)="dashboard()">📊 Dashboard</button>
     </div>

      @if (notice()) {
        <div class="notice" (click)="notice.set('')">🔔 {{ notice() }}</div>
      }

      <div class="card">
        <h3>New quiz from a course</h3>
        <app-upload-zone [file]="file()" (picked)="file.set($event)" />
        <div class="row">
          <label>Difficulty
            <select [(ngModel)]="difficulty">
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </label>
          <label>Questions (5 to 20)
            <input type="number" min="5" max="20" [(ngModel)]="count" />
          </label>
          <button (click)="upload()" [disabled]="!file() || uploading()">Generate quiz</button>
        </div>
        @if (error()) { <p class="error">{{ error() }}</p> }
      </div>

      <h3>My quizzes</h3>
      @for (q of quizzes(); track q.id) {
        <app-quiz-card [quiz]="q" (selected)="openQuiz($event)" />
      } @empty {
        <p class="hint">No quiz yet. Upload a course above.</p>
      }
    </div>
  `,
})
export class Teacher {
  private api = inject(Api);
  private session = inject(Session);
  private router = inject(Router);

  quizzes = signal<Quiz[]>([]);
  file = signal<File | null>(null);
  uploading = signal(false);
  notice = signal('');
  error = signal('');

  difficulty = 'medium';
  count = 10;

  constructor() {
    this.load();
    // while a quiz is being generated, check every 3 seconds
    interval(3000).pipe(takeUntilDestroyed()).subscribe(() => {
      if (this.quizzes().some((q) => q.status === 'GENERATING')) this.load();
    });
  }

  load() {
    this.api.myQuizzes(this.session.user()!.id).subscribe((list) => {
      const before = this.quizzes();
      for (const q of list) {
        const old = before.find((b) => b.id === q.id);
        if (old?.status === 'GENERATING' && q.status === 'DRAFT') {
          this.notice.set(`"${q.title}" is ready for your review`);
        }
        if (old?.status === 'GENERATING' && q.status === 'FAILED') {
          this.notice.set(`Generation failed for "${q.title}"`);
        }
      }
      this.quizzes.set([...list].reverse());
    });
  }

  upload() {
    const f = this.file();
    if (!f) return;
    this.uploading.set(true);
    this.error.set('');
    this.api.uploadCourse(f, this.difficulty, this.count, this.session.user()!.id).subscribe({
      next: () => {
        this.uploading.set(false);
        this.file.set(null);
        this.load();
      },
      error: (e) => {
        this.uploading.set(false);
        this.error.set(typeof e.error === 'string' ? e.error : 'Upload failed');
      },
    });
  }

  openQuiz(q: Quiz) {
    this.router.navigate(['/teacher/review', q.id]);
  }
    dashboard() {
    this.router.navigate(['/teacher/dashboard']);
  }
}