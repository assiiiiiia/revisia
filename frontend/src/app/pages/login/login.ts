
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Api } from '../../core/api';
import { Session } from '../../core/session';
import { Role } from '../../core/models';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private api = inject(Api);
  private session = inject(Session);
  private router = inject(Router);

  mode = signal<'login' | 'register'>('login');
  busy = signal(false);
  error = signal('');
  passwordVisible = signal(false);

  name = '';
  email = '';
  password = '';
  role: Role = 'STUDENT';

  changeMode(newMode: 'login' | 'register') {
    this.mode.set(newMode);
    this.error.set('');
    this.passwordVisible.set(false);
  }

  togglePassword() {
    this.passwordVisible.update(value => !value);
  }

  submit() {
    if (this.busy()) return;

    if (
      !this.email.trim() ||
      !this.password ||
      (this.mode() === 'register' && !this.name.trim())
    ) {
      this.error.set('Please complete all required fields.');
      return;
    }

    this.busy.set(true);
    this.error.set('');

    const call = this.mode() === 'login'
      ? this.api.login({
          email: this.email.trim(),
          password: this.password
        })
      : this.api.register({
          name: this.name.trim(),
          email: this.email.trim(),
          password: this.password,
          role: this.role
        });

    call.subscribe({
      next: (user) => {
        this.session.set(user);
        this.router.navigate([
          user.role === 'TEACHER' ? '/teacher' : '/student'
        ]);
      },

      error: (e) => {
        this.busy.set(false);

        const response = e?.error;

        if (typeof response === 'string') {
          this.error.set(response);
        } else if (response?.message) {
          this.error.set(response.message);
        } else {
          this.error.set(
            'Something went wrong. Please check your information and try again.'
          );
        }
      }
    });
  }
}
