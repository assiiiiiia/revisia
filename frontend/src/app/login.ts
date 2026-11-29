import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Api } from './api';
import { Session } from './session';
import { Role } from './models';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  template: `
    <div class="card auth">
      <h1>RévisIA</h1>
      <p class="hint">The AI proposes, the teacher decides.</p>
      <div class="row">
        <button [class.secondary]="mode() !== 'login'" (click)="mode.set('login')">Log in</button>
        <button [class.secondary]="mode() !== 'register'" (click)="mode.set('register')">Register</button>
      </div>
      @if (mode() === 'register') {
        <input placeholder="Full name" [(ngModel)]="name" />
        <select [(ngModel)]="role">
          <option value="STUDENT">Student</option>
          <option value="TEACHER">Teacher</option>
        </select>
      }
      <input type="email" placeholder="Email" [(ngModel)]="email" />
      <input type="password" placeholder="Password" [(ngModel)]="password" />
      <button (click)="submit()" [disabled]="busy()">
        {{ mode() === 'login' ? 'Log in' : 'Create account' }}
      </button>
      @if (error()) { <p class="error">{{ error() }}</p> }
    </div>
  `,
})
export class Login {
  private api = inject(Api);
  private session = inject(Session);
  private router = inject(Router);

  mode = signal<'login' | 'register'>('login');
  busy = signal(false);
  error = signal('');

  name = '';
  email = '';
  password = '';
  role: Role = 'STUDENT';

  submit() {
    this.busy.set(true);
    this.error.set('');
    const call = this.mode() === 'login'
      ? this.api.login({ email: this.email, password: this.password })
      : this.api.register({ name: this.name, email: this.email, password: this.password, role: this.role });

    call.subscribe({
      next: (u) => {
        this.session.set(u);
        this.router.navigate([u.role === 'TEACHER' ? '/teacher' : '/student']);
      },
      error: (e) => {
        this.busy.set(false);
        this.error.set(typeof e.error === 'string' ? e.error : 'Could not reach the server');
      },
    });
  }
}