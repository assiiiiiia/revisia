import { Component, computed, input } from '@angular/core';
import { TPipe } from '../../core/t.pipe';

@Component({
  selector: 'app-encouragement',
  imports: [TPipe],
  templateUrl: './encouragement.html',
  styleUrl: './encouragement.css',
})
export class Encouragement {
  // score out of 20, or null when the student has no result yet
  score = input<number | null>(null);

  level = computed(() => {
    const s = this.score();
    if (s === null) return 'start';
    if (s >= 15) return 'great';
    if (s >= 10) return 'good';
    return 'keep';
  });

  image = computed(() => `/images/mood-${this.level()}.png`);
}