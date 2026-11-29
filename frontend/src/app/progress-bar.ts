import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-progress-bar',
  template: `
    <div class="progress"><div [style.width.%]="percent()"></div></div>
    <small class="hint">{{ label() }}</small>
  `,
})
export class ProgressBar {
  value = input.required<number>();
  max = input.required<number>();
  label = input('');

  percent = computed(() => (this.max() ? (this.value() / this.max()) * 100 : 0));
}