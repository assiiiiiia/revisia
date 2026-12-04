
import { Component, input, output } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { Quiz } from '../../core/models';

@Component({
  selector: 'app-quiz-card',
  imports: [TitleCasePipe],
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
