import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { LanguageSwitch } from './components/language-switch/language-switch';
import { TPipe } from './core/t.pipe';
import { Session } from './core/session';
import { Logo } from './components/logo/logo';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet, Logo, LanguageSwitch, TPipe],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  session = inject(Session);
  private router = inject(Router);

  // current url as a signal (starts with the real browser path, so a page refresh is correct)
  private url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: window.location.pathname },
  );

  // the teacher area has its own sidebar, so the global header and footer are hidden there
  isTeacherArea = computed(() => this.url().startsWith('/teacher'));

  logout() {
    this.session.clear();
    this.router.navigate(['/']);
  }
}