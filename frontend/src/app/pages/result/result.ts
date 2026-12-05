import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Api } from '../../core/api';
import { TPipe } from '../../core/t.pipe';
import { Attempt } from '../../core/models';

@Component({
  selector: 'app-result',
  imports: [DatePipe, TPipe],
  templateUrl: './result.html',
  styleUrl: './result.css',
})
export class Result {
  private api = inject(Api);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  private attemptId = Number(this.route.snapshot.paramMap.get('id'));

  attempt = signal<Attempt | null>(null);
  loading = signal(true);
  error = signal('');
  letters = ['A', 'B', 'C', 'D', 'E', 'F'];

  tier = computed<'great' | 'ok' | 'low'>(() => {
    const score = this.attempt()?.scoreOn20 ?? 0;
    if (score >= 15) return 'great';
    if (score >= 10) return 'ok';
    return 'low';
  });

  tierIcon = computed(() => {
    switch (this.tier()) {
      case 'great':
        return 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z';
      case 'ok':
        return 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm-3.5-8.5l2.5 2.5 4.5-5';
      default:
        return 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-13v5m0 3.5h.01';
    }
  });

  moodImage = computed(() => {
    const map: Record<'great' | 'ok' | 'low', string> = {
      great: '/images/mood-great.svg',
      ok: '/images/mood-good.svg',
      low: '/images/mood-keep.svg',
    };
    return map[this.tier()];
  });

  constructor() {
    this.api.getAttempt?.(this.attemptId)?.subscribe({
      next: (res) => {
        this.attempt.set(res);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('result.errorLoad');
        this.loading.set(false);
      },
    });
  }

  back() {
    this.router.navigate(['/student'], { fragment: 'results' });
  }

  retake() {
    const quizId = this.attempt()?.quizId;
    if (quizId) {
      this.router.navigate(['/student/quiz', quizId]);
    } else {
      this.back();
    }
  }
}