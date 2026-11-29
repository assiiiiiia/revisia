import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-result-chart',
  template: `
    <svg viewBox="0 0 120 120" width="160" height="160">
      <circle cx="60" cy="60" r="50" fill="none" stroke="#fecaca" stroke-width="14" />
      <circle cx="60" cy="60" r="50" fill="none" stroke="#22c55e" stroke-width="14"
              stroke-linecap="round" transform="rotate(-90 60 60)"
              [attr.stroke-dasharray]="dash()" />
      <text x="60" y="68" text-anchor="middle" font-size="22" font-weight="bold">
        {{ correct() }}/{{ total() }}
      </text>
    </svg>
  `,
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