import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, concatMap, from, switchMap, toArray } from 'rxjs';

import { Api } from '../../core/api';
import { I18n } from '../../core/i18n';
import { TPipe } from '../../core/t.pipe';
import { Quiz } from '../../core/models';

@Component({
  selector: 'app-review',
  imports: [FormsModule, TPipe],
  templateUrl: './review.html',
  styleUrl: './review.css',
})
export class Review {
  private api = inject(Api);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private i18n = inject(I18n);

  private id = Number(this.route.snapshot.paramMap.get('id'));

  quiz = signal<Quiz | null>(null);
  loading = signal(true);
  busy = signal(false);
  dirty = signal(false);
  showHelp = signal(false);
  message = signal(''); // translation key
  error = signal(''); // translation key
  locked = computed(() => this.quiz()?.status !== 'DRAFT');

  
  letters = ['A', 'B', 'C', 'D', 'E', 'F'];

  constructor() {
    this.api.getQuiz(this.id).subscribe({
      next: (q) => {
        this.quiz.set(q);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('review.errorLoad');
      },
    });
  }

  touch() {
    this.dirty.set(true);
    this.message.set('');
    this.error.set('');
  }

  // saved one after the other, so requests never overwrite each other
  private saveAll(qz: Quiz) {
    return from(qz.questions).pipe(
      concatMap((q) => this.api.updateQuestion(qz.id, q)),
      toArray(),
    );
  }

  private valid(qz: Quiz) {
    return qz.questions.every((q) => !!q.text?.trim() && q.options.every((o) => !!o?.trim()));
  }

  private run<T>(obs: Observable<T>, done: (r: T) => void) {
    this.busy.set(true);
    this.message.set('');
    this.error.set('');
    obs.subscribe({
      next: (r) => {
        this.busy.set(false);
        done(r);
      },
      error: () => {
        this.busy.set(false);
        this.error.set('review.errorGeneric');
      },
    });
  }

  save() {
    const qz = this.quiz();
    if (!qz) return;
    if (!this.valid(qz)) {
      this.error.set('review.errorEmpty');
      return;
    }
    this.run(this.saveAll(qz), () => {
      this.dirty.set(false);
      this.message.set('review.savedMsg');
    });
  }

  publish() {
    const qz = this.quiz();
    if (!qz) return;
    if (!this.valid(qz)) {
      this.error.set('review.errorEmpty');
      return;
    }
    this.run(this.saveAll(qz).pipe(switchMap(() => this.api.publish(qz.id))), (published) => {
      this.quiz.set(published);
      this.dirty.set(false);
      this.message.set('review.publishedMsg');
    });
  }

  remove(questionId: number) {
    const qz = this.quiz();
    if (!qz || !confirm(this.i18n.t('review.confirmDelete'))) return;
    this.message.set('');
    this.api.deleteQuestion(qz.id, questionId).subscribe({
      next: () =>
        this.quiz.set({ ...qz, questions: qz.questions.filter((q) => q.id !== questionId) }),
      error: () => this.error.set('review.errorGeneric'),
    });
  }

  back() {
    this.router.navigate(['/teacher'], { fragment: 'my-quizzes' });
  }
}