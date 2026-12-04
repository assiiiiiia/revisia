import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { Session } from './core/session';
import { signal } from '@angular/core';
import {  NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  session = inject(Session);
  private router = inject(Router);

  logout() {
    this.session.clear();
    this.router.navigate(['/']);
  }
  

  isTeacherArea = signal(
    this.router.url.startsWith('/teacher')
  );

  constructor() {
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd)
      )
      .subscribe(event => {
        const navigation = event as NavigationEnd;

        this.isTeacherArea.set(
          navigation.urlAfterRedirects.startsWith('/teacher')
        );
      });
}
}
