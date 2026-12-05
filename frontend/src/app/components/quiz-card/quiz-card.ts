import { Component, input, output } from '@angular/core';
import { Quiz } from '../../core/models';
import { TPipe } from '../../core/t.pipe';

@Component({
  selector: 'app-quiz-card',
  imports: [TPipe],
  templateUrl: './quiz-card.html',
  styleUrl: './quiz-card.css',
})
export class QuizCard {
  quiz = input.required<Quiz>();
  selected = output<Quiz>();

  canOpen() {
    const status = this.quiz().status;
    return status === 'DRAFT' || status === 'PUBLISHED';
  }

  clicked() {
    if (this.canOpen()) {
      this.selected.emit(this.quiz());
    }
  }
}