import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { switchMap, tap } from 'rxjs';
import { Api } from './api';
import { Attempt, StudentQuiz } from './models';
import { ResultChart } from './result-chart';

@Component({
  selector: 'app-result',
  imports: [ResultChart],
  template: `
    <div class="page">
      <button class="link" (click)="back()">← Back to my space</button>

      @if (attempt(); as a) {
        <div class="card row">
          <div>
            <h2>Your result</h2>
            <div class="score">{{ a.scoreOn20 }} / 20</div>
            <p class="hint">{{ a.correctCount }} correct answers out of {{ a.total }}</p>
          </div>
          <app-result-chart [correct]="a.correctCount" [total]="a.total" />
        </div>

        <h3>Detail of your answers</h3>
        @for (r of a.answers; track r.id; let i = $index) {
          <div class="card">
            <strong>{{ i + 1 }}. {{ r.questionText }}</strong>
            @for (o of options(r.questionId); track $index; let k = $index) {
              <div class="opt" [class.good]="k === r.correctIndex" [class.bad]="k === r.selectedIndex && !r.correct">
                {{ o }}
                @if (k === r.correctIndex) { ✓ }
                @if (k === r.selectedIndex && !r.correct) { (your answer) }
              </div>
            }
            @if (r.selectedIndex === -1) { <p class="error">Not answered</p> }
            @if (r.explanation) { <p class="hint">💡 {{ r.explanation }}</p> }
          </div>
        }
      }

      @if (error()) { <p class="error">{{ error() }}</p> }
    </div>
  `,
})
export class Result {
  private api = inject(Api);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  attempt = signal<Attempt | null>(null);
  quiz = signal<StudentQuiz | null>(null);
  error = signal('');

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.api.getAttempt(id).pipe(
      tap((a) => this.attempt.set(a)),
      switchMap((a) => this.api.studentQuiz(a.quizId)),
    ).subscribe({
      next: (q) => this.quiz.set(q),
      error: () => this.error.set('Could not load all the details'),
    });
  }

  // option texts come from the published quiz, matched by question id
  options(questionId: number): string[] {
    return this.quiz()?.questions.find((q) => q.id === questionId)?.options ?? [];
  }

  back() {
    this.router.navigate(['/student']);
  }
}