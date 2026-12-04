import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-progress-bar',
  templateUrl: './progress-bar.html',
  styleUrl: './progress-bar.css',
})
export class ProgressBar {
  value = input.required<number>();
  max = input.required<number>();
  label = input('');

  percent = computed(() => (this.max() ? (this.value() / this.max()) * 100 : 0));
}
