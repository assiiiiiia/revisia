import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Api } from './api';
import { Session } from './session';
import { Quiz, QuizStats } from './models';

@Component({
  selector: 'app-dashboard',
  imports: [FormsModule],
  template: `
    <div class="page">
      <button class="link" (click)="back()">← Back to my quizzes</button>
      <h2>Results dashboard</h2>

      @if (quizzes().length === 0) {
        <p class="hint">Publish a quiz first to see its results.</p>
      } @else {
        <label>Quiz
          <select [ngModel]="selectedId()" (ngModelChange)="select($event)">
            @for (q of quizzes(); track q.id) {
              <option [ngValue]="q.id">{{ q.title }}</option>
            }
          </select>
        </label>
      }

      @if (stats(); as s) {
        <div class="stats">
          <div class="card stat"><div class="score">{{ s.attempts }}</div><small>attempts</small></div>
          <div class="card stat"><div class="score">{{ s.students }}</div><small>students</small></div>
          <div class="card stat"><div class="score">{{ s.average }}</div><small>average /20</small></div>
          <div class="card stat"><div class="score">{{ s.best }}</div><small>best</small></div>
          <div class="card stat"><div class="score">{{ s.worst }}</div><small>lowest</small></div>
        </div>

        <div class="card">
          <h3>Score distribution (/20)</h3>
          @for (b of s.distribution; track b.label) {
            <div class="bar-row">
              <span>{{ b.label }}</span>
              <div class="bar"><div [style.width.%]="width(b.count)"></div></div>
              <span>{{ b.count }}</span>
            </div>
          }
        </div>

        <div class="card">
          <h3>Most missed questions</h3>
          @for (m of s.mostMissed; track m.questionId) {
            <div class="row">
              <span>{{ m.text }}</span>
              <strong>{{ m.missRate }}% wrong ({{ m.wrong }}/{{ m.total }})</strong>
            </div>
          } @empty {
            <p class="hint">No attempt yet for this quiz.</p>
          }
        </div>
      }

      @if (error()) { <p class="error">{{ error() }}</p> }
    </div>
  `,
})
export class Dashboard {
  private api = inject(Api);
  private session = inject(Session);
  private router = inject(Router);

  quizzes = signal<Quiz[]>([]);
  selectedId = signal<number | null>(null);
  stats = signal<QuizStats | null>(null);
  error = signal('');

  constructor() {
    this.api.myQuizzes(this.session.user()!.id).subscribe((list) => {
      const published = list.filter((q) => q.status === 'PUBLISHED');
      this.quizzes.set(published);
      if (published.length) this.select(published[0].id);
    });
  }

  select(id: number) {
    this.selectedId.set(id);
    this.stats.set(null);
    this.error.set('');
    this.api.quizStats(id).subscribe({
      next: (r) => (r.data ? this.stats.set(r.data.quizStats) : this.error.set('GraphQL returned an error')),
      error: () => this.error.set('Could not load the statistics'),
    });
  }

  width(count: number) {
    const max = Math.max(1, ...(this.stats()?.distribution.map((b) => b.count) ?? [1]));
    return (count / max) * 100;
  }

  back() {
    this.router.navigate(['/teacher']);
  }
}