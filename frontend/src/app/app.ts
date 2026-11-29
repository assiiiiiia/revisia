import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { Session } from './session';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    @if (session.user(); as u) {
      <header class="bar">
        <strong>RévisIA</strong>
        <span>{{ u.name }} ({{ u.role }})</span>
        <button class="secondary" (click)="logout()">Log out</button>
      </header>
    }
    <router-outlet />
  `,
})
export class App {
  session = inject(Session);
  private router = inject(Router);

  logout() {
    this.session.clear();
    this.router.navigate(['/']);
  }
}