import { Component, OnDestroy, inject, input, signal } from '@angular/core';

import { Explain } from '../../core/explain';
import { I18n } from '../../core/i18n';
import { TPipe } from '../../core/t.pipe';

const WORD_DELAY_MS = 55; // one word every 55 ms

@Component({
  selector: 'app-explain-box',
  imports: [TPipe],
  templateUrl: './explain-box.html',
  styleUrl: './explain-box.css',
})
export class ExplainBox implements OnDestroy {
  private explain = inject(Explain);
  private i18n = inject(I18n);

  question = input.required<string>();
  options = input<string[]>([]);
  selectedIndex = input.required<number>();
  correctIndex = input.required<number>();
  teacherExplanation = input<string>('');

  state = signal<'idle' | 'waiting' | 'typing' | 'done' | 'error'>('idle');
  shown = signal(''); // the text the student already sees

  private pending = ''; // received from the server, not displayed yet
  private finished = false; // the server has sent everything
  private timer: ReturnType<typeof setInterval> | null = null;
  private abort: AbortController | null = null;

  async ask() {
    this.reset();
    const ctrl = new AbortController();
    this.abort = ctrl;
    this.state.set('waiting');
    this.timer = setInterval(() => this.tick(), WORD_DELAY_MS);

    try {
      await this.explain.stream(
        {
          question: this.question(),
          options: this.options(),
          selectedIndex: this.selectedIndex(),
          correctIndex: this.correctIndex(),
          teacherExplanation: this.teacherExplanation(),
          language: this.i18n.lang(),
        },
        (text) => {
          if (this.abort !== ctrl) return;
          this.pending += text;
          if (this.state() === 'waiting') this.state.set('typing');
        },
        ctrl.signal,
      );
      if (this.abort === ctrl) this.finished = true;
    } catch {
      if (this.abort === ctrl && !ctrl.signal.aborted) this.fail();
    }
  }

  stop() {
    this.abort?.abort();
    this.stopTimer();
    this.state.set(this.shown() ? 'done' : 'idle');
  }

  // called by the timer: show the next complete word
  private tick() {
    const word =
      /^\s*\S+\s+/.exec(this.pending) ?? (this.finished ? /^\s*\S+\s*$/.exec(this.pending) : null);

    if (word) {
      this.shown.update((s) => s + word[0]);
      this.pending = this.pending.slice(word[0].length);
    } else if (this.finished) {
      this.stopTimer();
      this.state.set(this.shown() ? 'done' : 'error');
    }
  }

  private fail() {
    this.stopTimer();
    this.state.set('error');
  }

  private stopTimer() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  private reset() {
    this.abort?.abort();
    this.abort = null;
    this.stopTimer();
    this.pending = '';
    this.finished = false;
    this.shown.set('');
  }

  ngOnDestroy() {
    this.reset();
  }
}