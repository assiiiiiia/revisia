import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { Api } from '../../core/api';
import { Session } from '../../core/session';
import { Attempt, QuizSummary } from '../../core/models';

@Component({
  selector: 'app-student',
  imports: [DatePipe],
  templateUrl: './student.html',
  styleUrl: './student.css',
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
