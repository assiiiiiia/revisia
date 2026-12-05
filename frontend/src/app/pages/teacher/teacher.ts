import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { interval } from 'rxjs';

import { Api } from '../../core/api';
import { Session } from '../../core/session';
import { I18n } from '../../core/i18n';
import { TPipe } from '../../core/t.pipe';
import { Quiz } from '../../core/models';
import { UploadZone } from '../../components/upload-zone/upload-zone';
import { QuizCard } from '../../components/quiz-card/quiz-card';

@Component({
  selector: 'app-teacher',
  imports: [FormsModule, UploadZone, QuizCard, TPipe],
  templateUrl: './teacher.html',
  styleUrls: ['./teacher.css', './teacher-list.css'],
})
export class Teacher {
  private api = inject(Api);
  private session = inject(Session);
  private router = inject(Router);
  private i18n = inject(I18n);
  private toastTimer?: ReturnType<typeof setTimeout>;

  toastType = signal<'success' | 'error'>('success');
  quizzes = signal<Quiz[]>([]);
  file = signal<File | null>(null);

  uploading = signal(false);
  loading = signal(false);

  notice = signal('');
  error = signal('');

  search = signal('');
  activeFilter = signal('ALL');

  difficulty = 'medium';
  count = 10;

  teacherName = computed(() => this.session.user()?.name ?? 'Teacher');

  totalQuizzes = computed(() => this.quizzes().length);
  publishedCount = computed(() => this.quizzes().filter((q) => q.status === 'PUBLISHED').length);
  draftCount = computed(() => this.quizzes().filter((q) => q.status === 'DRAFT').length);
  generatingCount = computed(() => this.quizzes().filter((q) => q.status === 'GENERATING').length);

  filteredQuizzes = computed(() => {
    const term = this.search().toLowerCase().trim();

    return this.quizzes().filter((q) => {
      const matchesSearch = q.title.toLowerCase().includes(term);
      const matchesFilter = this.activeFilter() === 'ALL' || q.status === this.activeFilter();
      return matchesSearch && matchesFilter;
    });
  });

  constructor() {
    this.load();

    // while a quiz is being generated, check every 3 seconds
    interval(3000)
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        if (this.generatingCount() > 0) this.load();
      });
  }

  showToast(message: string, type: 'success' | 'error' = 'success') {
    this.notice.set('');
    this.error.set('');

    if (this.toastTimer) clearTimeout(this.toastTimer);

    this.toastType.set(type);

    if (type === 'success') this.notice.set(message);
    else this.error.set(message);

    this.toastTimer = setTimeout(() => {
      this.notice.set('');
      this.error.set('');
    }, 4500);
  }

  load() {
    const user = this.session.user();
    if (!user) return;

    this.loading.set(true);

    this.api.myQuizzes(user.id).subscribe({
      next: (list) => {
        const previous = this.quizzes();

        for (const q of list) {
          const old = previous.find((b) => b.id === q.id);

          if (old?.status === 'GENERATING' && q.status === 'DRAFT') {
            this.showToast(this.i18n.t('teacher.toastReady', { title: q.title }), 'success');
          }

          if (old?.status === 'GENERATING' && q.status === 'FAILED') {
            this.showToast(this.i18n.t('teacher.toastFailed', { title: q.title }), 'error');
          }
        }

        this.quizzes.set([...list].reverse());
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.showToast(this.i18n.t('teacher.toastLoadError'), 'error');
      },
    });
  }

  upload() {
    const selectedFile = this.file();
    const user = this.session.user();

    if (!selectedFile || !user || this.uploading()) return;

    if (this.count < 5 || this.count > 20) {
      this.showToast(this.i18n.t('teacher.toastCount'), 'error');
      return;
    }

    this.uploading.set(true);
    this.notice.set('');
    this.error.set('');

    this.api.uploadCourse(selectedFile, this.difficulty, this.count, user.id).subscribe({
      next: () => {
        this.uploading.set(false);
        this.file.set(null);
        this.showToast(this.i18n.t('teacher.toastUploaded'), 'success');
        this.load();
      },
      error: (e) => {
        this.uploading.set(false);
        this.showToast(
          typeof e.error === 'string' && e.error
            ? e.error
            : e.error?.message || this.i18n.t('teacher.toastUploadFailed'),
          'error',
        );
      },
    });
  }

  scrollTo(sectionId: string): void {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  openQuiz(q: Quiz) {
    this.router.navigate(['/teacher/review', q.id]);
  }

  setFilter(filter: string) {
    this.activeFilter.set(filter);
  }

  clearFile() {
    this.file.set(null);
  }

  dismissNotice() {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.notice.set('');
    this.error.set('');
  }
}