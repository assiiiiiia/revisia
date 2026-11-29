import { Routes } from '@angular/router';
import { Login } from './login';
import { Teacher } from './teacher';
import { Review } from './review';
import { Student } from './student';
import { studentGuard, teacherGuard } from './guards';
import { TakeQuiz } from './take-quiz';
import { Result } from './result';
import { Dashboard } from './dashboard';

export const routes: Routes = [
  { path: '', component: Login },
  { path: 'teacher', component: Teacher, canActivate: [teacherGuard] },
  { path: 'teacher/review/:id', component: Review, canActivate: [teacherGuard] },
  { path: 'teacher/dashboard', component: Dashboard, canActivate: [teacherGuard] },
  { path: 'student', component: Student, canActivate: [studentGuard] },
  { path: 'student/quiz/:id', component: TakeQuiz, canActivate: [studentGuard] },
  { path: 'student/result/:id', component: Result, canActivate: [studentGuard] },
  { path: '**', redirectTo: '' },
];