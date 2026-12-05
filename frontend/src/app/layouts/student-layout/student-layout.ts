import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';

import { Session } from '../../core/session';
import { TPipe } from '../../core/t.pipe';
import { Logo } from '../../components/logo/logo';
import { LanguageSwitch } from '../../components/language-switch/language-switch';

@Component({
  selector: 'app-student-layout',
  imports: [RouterOutlet, RouterLink, TPipe, Logo, LanguageSwitch],
  templateUrl: './student-layout.html',
  styleUrl: './student-layout.css',
})
export class StudentLayout {
  private session = inject(Session);
  private router = inject(Router);

  name = computed(() => this.session.user()?.name ?? 'Student');
  initial = computed(() => this.name().charAt(0).toUpperCase());

  logout() {
    this.session.clear();
    this.router.navigate(['/']);
  }
}