import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { switchMap, tap } from 'rxjs';
import { Api } from '../../core/api';
import { Attempt, StudentQuiz } from '../../core/models';
import { ResultChart } from '../../components/result-chart/result-chart';

@Component({
  selector: 'app-result',
  imports: [ResultChart],
  templateUrl: './result.html',
  styleUrl: './result.css',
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
