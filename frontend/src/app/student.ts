import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { Api } from './api';
import { Session } from './session';
import { Attempt, QuizSummary } from './models';

@Component({
  selector: 'app-student',
  imports: [DatePipe],
  template: `
    <div class="page">
      <h2>Student space</h2>

      <h3>Available quizzes</h3>
      @for (q of quizzes(); track q.id) {
        <div class="card clickable" (click)="start(q.id)">
          <div class="row">
            <strong>{{ q.title }}</strong>
            <button>Start</button>
          </div>
          <small class="hint">{{ q.difficulty }} · {{ q.questionCount }} questions</small>
        </div>
      } @empty {
        <p class="hint">No quiz is published yet.</p>
      }

      <h3>My attempts</h3>
      @for (a of attempts(); track a.id) {
        <div class="card clickable" (click)="openResult(a.id)">
          <div class="row">
            <strong>{{ title(a.quizId) }}</strong>
            <span>{{ a.scoreOn20 }}/20 · {{ a.correctCount }}/{{ a.total }}</span>
          </div>
          <small class="hint">{{ a.createdAt | date: 'short' }}</small>
        </div>
      } @empty {
        <p class="hint">You have not taken any quiz yet.</p>
      }
    </div>
  `,
})
export class Student {
  private api = inject(Api);
  private session = inject(Session);
  private router = inject(Router);

  quizzes = signal<QuizSummary[]>([]);
  attempts = signal<Attempt[]>([]);

  constructor() {
    this.api.publishedQuizzes().subscribe((q) => this.quizzes.set(q));
    this.api.myAttempts(this.session.user()!.id).subscribe((a) => this.attempts.set([...a].reverse()));
  }

  title(quizId: number) {
    return this.quizzes().find((q) => q.id === quizId)?.title ?? `Quiz #${quizId}`;
  }

  start(id: number) {
    this.router.navigate(['/student/quiz', id]);
  }

  openResult(id: number) {
    this.router.navigate(['/student/result', id]);
  }
}