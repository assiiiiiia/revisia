import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter, map } from 'rxjs';

import { Session } from '../../core/session';
import { TPipe } from '../../core/t.pipe';
import { Logo } from '../../components/logo/logo';
import { LanguageSwitch } from '../../components/language-switch/language-switch';

@Component({
  selector: 'app-teacher-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TPipe, Logo, LanguageSwitch],
  templateUrl: './teacher-layout.html',
  styleUrl: './teacher-layout.css',
})
export class TeacherLayout {
  private session = inject(Session);
  private router = inject(Router);

  teacherName = computed(() => this.session.user()?.name ?? 'Teacher');

  private url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: window.location.pathname },
  );

  // title shown in the top bar (a translation key)
  pageTitleKey = computed(() => {
    const url = this.url();
    if (url.startsWith('/teacher/analytics')) return 'nav.analytics';
    if (url.startsWith('/teacher/review')) return 'nav.review';
    return 'nav.overview';
  });

  logout() {
    this.session.clear();
    this.router.navigate(['/']);
  }
}