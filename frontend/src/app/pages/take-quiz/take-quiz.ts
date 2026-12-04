import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Api } from '../../core/api';
import { Session } from '../../core/session';
import { StudentQuiz } from '../../core/models';
import { ProgressBar } from '../../components/progress-bar/progress-bar';

@Component({
  selector: 'app-take-quiz',
  imports: [ProgressBar],
  templateUrl: './take-quiz.html',
  styleUrl: './take-quiz.css',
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
