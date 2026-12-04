import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { concatMap, from, switchMap, toArray } from 'rxjs';
import { Api } from '../../core/api';
import { Quiz } from '../../core/models';

@Component({
  selector: 'app-review',
  imports: [FormsModule],
  templateUrl: './review.html',
  styleUrl: './review.css',
})
export class Review {
  private api = inject(Api);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  private id = Number(this.route.snapshot.paramMap.get('id'));

  quiz = signal<Quiz | null>(null);
  busy = signal(false);
  message = signal('');
  error = signal('');
  locked = computed(() => this.quiz()?.status !== 'DRAFT');

  constructor() {
    this.api.getQuiz(this.id).subscribe((q) => this.quiz.set(q));
  }

  // saved one after the other, so requests never overwrite each other
  private saveAll(qz: Quiz) {
    return from(qz.questions).pipe(
      concatMap((q) => this.api.updateQuestion(qz.id, q)),
      toArray(),
    );
  }

  save() {
    const qz = this.quiz();
    if (!qz) return;
    this.busy.set(true);
    this.message.set('');
    this.error.set('');
    this.saveAll(qz).subscribe({
      next: () => { this.busy.set(false); this.message.set('Changes saved ✓'); },
      error: (e) => this.fail(e),
    });
  }

  publish() {
    const qz = this.quiz();
    if (!qz) return;
    this.busy.set(true);
    this.message.set('');
    this.error.set('');
    this.saveAll(qz).pipe(switchMap(() => this.api.publish(qz.id))).subscribe({
      next: (published) => {
        this.busy.set(false);
        this.quiz.set(published);
        this.message.set('Published! Students can now see this quiz.');
      },
      error: (e) => this.fail(e),
    });
  }

  remove(questionId: number) {
    const qz = this.quiz();
    if (!qz) return;
    this.api.deleteQuestion(qz.id, questionId).subscribe({
      next: () => this.quiz.set({ ...qz, questions: qz.questions.filter((q) => q.id !== questionId) }),
      error: (e) => this.fail(e),
    });
  }

  back() {
    this.router.navigate(['/teacher']);
  }

  private fail(e: any) {
    this.busy.set(false);
    this.error.set(typeof e.error === 'string' ? e.error : 'Something went wrong');
  }
}
