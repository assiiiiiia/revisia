import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-result-chart',
  templateUrl: './result-chart.html',
  styleUrl: './result-chart.css',
})
export class ResultChart {
  correct = input.required<number>();
  total = input.required<number>();

  dash = computed(() => {
    const c = 2 * Math.PI * 50;
    const fraction = this.total() ? this.correct() / this.total() : 0;
    return `${fraction * c} ${c}`;
  });
}
