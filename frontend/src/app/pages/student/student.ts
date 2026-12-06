import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';

import { Api } from '../../core/api';
import { Session } from '../../core/session';
import { I18n } from '../../core/i18n';
import { TPipe } from '../../core/t.pipe';
import { Attempt, QuizSummary } from '../../core/models';

const RING = 326.73; // 2 * PI * r, with r = 52 in the template

@Component({
  selector: 'app-student',
  imports: [DatePipe, TPipe],
  templateUrl: './student.html',
  styleUrl: './student.css',
})
export class Student {
  private api = inject(Api);
  private session = inject(Session);
  private router = inject(Router);
  private i18n = inject(I18n);

  name = computed(() => this.session.user()?.name ?? '');
  quizzes = signal<QuizSummary[]>([]);
  attempts = signal<Attempt[]>([]);
  loading = signal(true);
  failed = signal(false);
  progress = signal(0); // 0 -> 1, drives the count-up numbers
  ghosts = [1, 2, 3, 4, 5, 6];

  taken = computed(() => this.attempts().length);
  average = computed(() => {
    const a = this.attempts();
    return a.length ? Math.round((a.reduce((s, x) => s + x.scoreOn20, 0) / a.length) * 10) / 10 : 0;
  });
  best = computed(() => Math.max(0, ...this.attempts().map((a) => a.scoreOn20)));

  // start | keep | good | great: picks the message and the illustration
  level = computed(() => {
    if (!this.taken()) return 'start';
    const avg = this.average();
    return avg >= 15 ? 'great' : avg >= 10 ? 'good' : 'keep';
  });
  image = computed(() => `/images/mood-${this.level()}.svg`);

  recent = computed(() => this.attempts().slice(0, 6).reverse()); // oldest -> newest
  ringOffset = computed(() => `${(RING * (1 - Math.min(this.average(), 20) / 20)).toFixed(1)}px`);

  bestByQuiz = computed(() => {
    const m = new Map<number, number>();
    for (const a of this.attempts()) m.set(a.quizId, Math.max(m.get(a.quizId) ?? 0, a.scoreOn20));
    return m;
  });

  shownAverage = computed(() => Math.round(this.average() * this.progress() * 10) / 10);
  tiles = computed(() => {
    const p = this.progress();
    return [
      {
        label: 'student.statTaken', hint: 'student.statTakenHint', tone: 'lavender',
        icon: 'M8.5 12.5l2.5 2.5 4.5-5M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
        value: Math.round(this.taken() * p),
      },
      {
        label: 'student.statBest', hint: 'analytics.outOf', tone: 'pink',
        icon: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
        value: Math.round(this.best() * p * 10) / 10,
      },
      {
        label: 'student.statAvailable', hint: 'student.statAvailableHint', tone: 'sage',
        icon: 'M4 4.5A1.5 1.5 0 0 1 5.5 3H19v15H5.5A1.5 1.5 0 0 0 4 19.5zM4 19.5A1.5 1.5 0 0 0 5.5 21H19v-3',
        value: Math.round(this.quizzes().length * p),
      },
    ];
  });

  constructor() {
    const id = this.session.user()!.id;
    forkJoin({ quizzes: this.api.publishedQuizzes(), attempts: this.api.myAttempts(id) }).subscribe({
      next: ({ quizzes, attempts }) => {
        this.quizzes.set(quizzes);
        // newest first
        this.attempts.set([...attempts].sort((x, y) => y.createdAt.localeCompare(x.createdAt)));
        this.loading.set(false);
        this.countUp();
      },
      error: () => {
        this.failed.set(true);
        this.loading.set(false);
      },
    });
  }

  // numbers count up from 0 in about one second (skipped if the user prefers reduced motion)
  private countUp() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.progress.set(1);
      return;
    }
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min((now - start) / 1000, 1);
      this.progress.set(1 - Math.pow(1 - t, 3));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  titleOf(quizId: number) {
    return (
      this.quizzes().find((q) => q.id === quizId)?.title ??
      this.i18n.t('student.unknownQuiz', { id: quizId })
    );
  }

  scoreClass(score: number) {
    return score >= 15 ? 'great' : score >= 10 ? 'ok' : 'low';
  }
    // ---------- results: search / filter / sort ----------
  query = signal('');
  scoreFilter = signal<'all' | 'great' | 'ok' | 'low'>('all');
  sort = signal<'newest' | 'oldest' | 'best' | 'worst'>('newest');

  filters = ['all', 'great', 'ok', 'low'] as const;
  sorts = ['newest', 'oldest', 'best', 'worst'] as const;

  // number shown on each chip
  counts = computed(() => {
    const c = { all: this.attempts().length, great: 0, ok: 0, low: 0 };
    for (const a of this.attempts()) c[this.scoreClass(a.scoreOn20) as 'great' | 'ok' | 'low']++;
    return c;
  });

  // attempts are already newest first
  filtered = computed(() => {
    const q = this.normalize(this.query().trim());
    const f = this.scoreFilter();

    const list = this.attempts().filter(
      (a) =>
        (f === 'all' || this.scoreClass(a.scoreOn20) === f) &&
        (!q || this.normalize(this.titleOf(a.quizId)).includes(q)),
    );

    switch (this.sort()) {
      case 'oldest':
        return [...list].reverse();
      case 'best':
        return [...list].sort((x, y) => y.scoreOn20 - x.scoreOn20);
      case 'worst':
        return [...list].sort((x, y) => x.scoreOn20 - y.scoreOn20);
      default:
        return list;
    }
  });

  // "Écrit" matches "ecrit": no accents, no case
  private normalize(s: string) {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  resetFilters() {
    this.query.set('');
    this.scoreFilter.set('all');
  }

  scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  start(id: number) {
    this.router.navigate(['/student/quiz', id]);
  }

  openResult(id: number) {
    this.router.navigate(['/student/result', id]);
  }
}