import { Component, input, output } from '@angular/core';
import { Quiz } from './models';

@Component({
  selector: 'app-quiz-card',
  template: `
    <div class="card" [class.clickable]="canOpen()" (click)="clicked()">
      <div class="row">
        <strong>{{ quiz().title }}</strong>
        <span class="badge {{ quiz().status }}">{{ quiz().status }}</span>
      </div>
      <small class="hint">{{ quiz().difficulty }} · {{ quiz().questionCount }} questions</small>
      @if (quiz().status === 'GENERATING') {
        <div><small>⏳ The AI is writing the questions…</small></div>
      }
    </div>
  `,
})
export class QuizCard {
  quiz = input.required<Quiz>();
  selected = output<Quiz>();

  canOpen() {
    const s = this.quiz().status;
    return s === 'DRAFT' || s === 'PUBLISHED';
  }

  clicked() {
    if (this.canOpen()) this.selected.emit(this.quiz());
  }
}