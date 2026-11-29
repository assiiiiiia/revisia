import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Api } from './api';
import { Session } from './session';
import { StudentQuiz } from './models';
import { ProgressBar } from './progress-bar';

@Component({
  selector: 'app-take-quiz',
  imports: [ProgressBar],
  template: `
    <div class="page">
      <button class="link" (click)="back()">← Back</button>

      @if (quiz(); as qz) {
        <h2>{{ qz.title }}</h2>
        <app-progress-bar [value]="answeredCount()" [max]="qz.questions.length"
                          [label]="answeredCount() + ' of ' + qz.questions.length + ' answered'" />

        @if (current(); as q) {
          <div class="card">
            <small class="hint">Question {{ index() + 1 }} / {{ qz.questions.length }}</small>
            <h3>{{ q.text }}</h3>
            @for (o of q.options; track $index; let k = $index) {
              <label class="option choice" [class.picked]="answers()[q.id] === k">
                <input type="radio" [name]="'q' + q.id" [checked]="answers()[q.id] === k"
                       (change)="choose(q.id, k)" />
                {{ o }}
              </label>
            }
          </div>
        }

        <div class="row">
          <button class="secondary" (click)="index.set(index() - 1)" [disabled]="index() === 0">Previous</button>
          @if (index() < qz.questions.length - 1) {
            <button (click)="index.set(index() + 1)">Next</button>
          } @else {
            <button (click)="submit()" [disabled]="busy()">Submit my answers</button>
          }
        </div>
      }

      @if (error()) { <p class="error">{{ error() }}</p> }
    </div>
  `,
})
export class TakeQuiz {
  private api = inject(Api);
  private session = inject(Session);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  private id = Number(this.route.snapshot.paramMap.get('id'));

  quiz = signal<StudentQuiz | null>(null);
  index = signal(0);
  answers = signal<Record<number, number>>({});
  busy = signal(false);
  error = signal('');

  current = computed(() => this.quiz()?.questions[this.index()] ?? null);
  answeredCount = computed(() => Object.keys(this.answers()).length);

  constructor() {
    this.api.studentQuiz(this.id).subscribe({
      next: (q) => this.quiz.set(q),
      error: () => this.error.set('This quiz is not available'),
    });
  }

  choose(questionId: number, optionIndex: number) {
    this.answers.update((a) => ({ ...a, [questionId]: optionIndex }));
  }

  submit() {
    const qz = this.quiz();
    if (!qz) return;
    const missing = qz.questions.length - this.answeredCount();
    if (missing > 0 && !confirm(`${missing} question(s) not answered. Submit anyway?`)) return;

    this.busy.set(true);
    this.api.submitAttempt({
      quizId: qz.id,
      studentId: this.session.user()!.id,
      answers: Object.entries(this.answers()).map(([qid, sel]) => ({ questionId: Number(qid), selectedIndex: sel })),
    }).subscribe({
      next: (attempt) => this.router.navigate(['/student/result', attempt.id]),
      error: (e) => {
        this.busy.set(false);
        this.error.set(typeof e.error === 'string' ? e.error : 'Could not submit');
      },
    });
  }

  back() {
    this.router.navigate(['/student']);
  }
}