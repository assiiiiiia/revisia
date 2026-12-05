import {
  Component,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Chart, registerables } from 'chart.js';

import { Api } from '../../core/api';
import { Session } from '../../core/session';
import { I18n } from '../../core/i18n';
import { TPipe } from '../../core/t.pipe';
import { Quiz, QuizStats } from '../../core/models';

Chart.register(...registerables);

// read a color from styles.css, so the chart follows your design tokens
const cssVar = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

@Component({
  selector: 'app-analytics',
  imports: [FormsModule, RouterLink, TPipe],
  templateUrl: './analytics.html',
  styleUrl: './analytics.css',
})
export class Analytics {
  private api = inject(Api);
  private session = inject(Session);
  private i18n = inject(I18n);

  quizzes = signal<Quiz[]>([]);
  selectedId = signal<number | null>(null);
  stats = signal<QuizStats | null>(null);

  loadingQuizzes = signal(true);
  loading = signal(false);
  error = signal('');

  private canvas = viewChild<ElementRef<HTMLCanvasElement>>('distributionCanvas');
  private chart?: Chart;

  constructor() {
    this.api.myQuizzes(this.session.user()!.id).subscribe({
      next: (list) => {
        const published = list.filter((q) => q.status === 'PUBLISHED').reverse();
        this.quizzes.set(published);
        this.loadingQuizzes.set(false);
        if (published.length) this.select(published[0].id);
      },
      error: () => {
        this.loadingQuizzes.set(false);
        this.error.set('analytics.error');
      },
    });

    // (re)draw the chart whenever the statistics, the canvas or the language change
    effect(() => {
      const stats = this.stats();
      const canvas = this.canvas();
      this.i18n.lang();
      untracked(() => this.drawChart(stats, canvas?.nativeElement));
    });

    inject(DestroyRef).onDestroy(() => this.chart?.destroy());
  }

  select(id: number) {
    this.selectedId.set(id);
    this.stats.set(null);
    this.error.set('');
    this.loading.set(true);

    this.api.quizStats(id).subscribe({
      next: (res) => {
        if (this.selectedId() !== id) return; // the teacher already picked another quiz
        this.loading.set(false);
        if (res.data) this.stats.set(res.data.quizStats);
        else this.error.set('analytics.error');
      },
      error: () => {
        if (this.selectedId() !== id) return;
        this.loading.set(false);
        this.error.set('analytics.error');
      },
    });
  }

  private drawChart(stats: QuizStats | null, canvas?: HTMLCanvasElement) {
    this.chart?.destroy();
    this.chart = undefined;

    if (!stats || !canvas || stats.attempts === 0) return;

    this.chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: stats.distribution.map((b) => b.label),
        datasets: [
          {
            label: this.i18n.t('analytics.students'),
            data: stats.distribution.map((b) => b.count),
            // low scores warm, high scores green
            backgroundColor: ['--danger', '--pink-dark', '--primary', '--sage-dark'].map(cssVar),
            borderRadius: 10,
            maxBarThickness: 64,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: cssVar('--border') } },
          x: { grid: { display: false } },
        },
      },
    });
  }
}