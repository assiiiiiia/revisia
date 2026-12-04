import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule, NgForm, NgModel } from '@angular/forms';
import { Router } from '@angular/router';

import { Api } from '../../core/api';
import { Session } from '../../core/session';
import { Role } from '../../core/models';
import { Logo } from '../../components/logo/logo';
import { AuthIllustration } from '../../components/auth-illustration/auth-illustration';
import { LanguageSwitch } from '../../components/language-switch/language-switch';
import { TPipe } from '../../core/t.pipe';
// messages sent by auth-service, mapped to translation keys
const KNOWN_SERVER_MESSAGES: Record<string, string> = {
  'Email already used': 'error.emailUsed',
  'Wrong email or password': 'error.wrongCredentials',
};
@Component({
  selector: 'app-login',
  imports: [FormsModule, Logo, AuthIllustration, LanguageSwitch, TPipe],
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
  submitted = signal(false);
  passwordVisible = signal(false);

  name = '';
  email = '';
  password = signal('');
  role: Role = 'STUDENT';

  // 0 = too short ... 4 = strong (only shown when registering)
  passwordScore = computed(() => {
    const p = this.password();
    if (p.length < 6) return 0;

    let score = 1;
    if (/[A-Za-z]/.test(p) && /\d/.test(p)) score++;
    if (p.length >= 10) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score;
  });

    // a translation key: the template translates it with the "t" pipe
  strengthKey = computed(() => 'strength.' + this.passwordScore());

  changeMode(newMode: 'login' | 'register') {
    this.mode.set(newMode);
    this.error.set('');
    this.submitted.set(false);
    this.passwordVisible.set(false);
  }

  togglePassword() {
    this.passwordVisible.update((value) => !value);
  }

  // show a field message once the user left the field, or tried to submit
  showError(control: NgModel) {
    return control.invalid && (control.touched || this.submitted());
  }

  submit(form: NgForm) {
    if (this.busy()) return;

    this.submitted.set(true);
    this.error.set('');

    if (form.invalid) return;

    this.busy.set(true);

    const call = this.mode() === 'login'
      ? this.api.login({
          email: this.email.trim(),
          password: this.password(),
        })
      : this.api.register({
          name: this.name.trim(),
          email: this.email.trim(),
          password: this.password(),
          role: this.role,
        });

    call.subscribe({
      next: (user) => {
        this.session.set(user);
        this.router.navigate([user.role === 'TEACHER' ? '/teacher' : '/student']);
      },

            error: (e) => {
        this.busy.set(false);

        if (e?.status === 0) {
          this.error.set('error.network');
          return;
        }

        // we keep a translation key; unknown server messages are shown as they are
        const body = e?.error;
        const message = typeof body === 'string' && body ? body : body?.message;
        this.error.set(KNOWN_SERVER_MESSAGES[message] ?? message ?? 'error.generic');
      },
    });
  }
}