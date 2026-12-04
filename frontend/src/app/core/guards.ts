import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Session } from './session';

export const teacherGuard: CanActivateFn = () => {
  const ok = inject(Session).user()?.role === 'TEACHER';
  return ok ? true : inject(Router).createUrlTree(['/']);
};

export const studentGuard: CanActivateFn = () => {
  const ok = inject(Session).user()?.role === 'STUDENT';
  return ok ? true : inject(Router).createUrlTree(['/']);
};
