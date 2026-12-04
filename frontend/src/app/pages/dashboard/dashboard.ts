import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Api } from '../../core/api';
import { Session } from '../../core/session';
import { Quiz, QuizStats } from '../../core/models';

@Component({
  selector: 'app-dashboard',
  imports: [FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private api = inject(Api);
  private session = inject(Session);
  private router = inject(Router);

  quizzes = signal<Quiz[]>([]);
  selectedId = signal<number | null>(null);
  stats = signal<QuizStats | null>(null);
  error = signal('');

  constructor() {
    this.api.myQuizzes(this.session.user()!.id).subscribe((list) => {
      const published = list.filter((q) => q.status === 'PUBLISHED');
      this.quizzes.set(published);
      if (published.length) this.select(published[0].id);
    });
  }

  select(id: number) {
    this.selectedId.set(id);
    this.stats.set(null);
    this.error.set('');
    this.api.quizStats(id).subscribe({
      next: (r) => (r.data ? this.stats.set(r.data.quizStats) : this.error.set('GraphQL returned an error')),
      error: () => this.error.set('Could not load the statistics'),
    });
  }

  width(count: number) {
    const max = Math.max(1, ...(this.stats()?.distribution.map((b) => b.count) ?? [1]));
    return (count / max) * 100;
  }

  back() {
    this.router.navigate(['/teacher']);
  }
}
