import { Injectable, signal } from '@angular/core';
import { User } from './models';

@Injectable({ providedIn: 'root' })
export class Session {
  user = signal<User | null>(JSON.parse(localStorage.getItem('user') ?? 'null'));

  set(u: User) {
    localStorage.setItem('user', JSON.stringify(u));
    this.user.set(u);
  }

  clear() {
    localStorage.removeItem('user');
    this.user.set(null);
  }
}