import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Teacher } from './pages/teacher/teacher';
import { Review } from './pages/review/review';
import { Student } from './pages/student/student';
import { studentGuard, teacherGuard } from './core/guards';
import { TakeQuiz } from './pages/take-quiz/take-quiz';
import { Result } from './pages/result/result';
import { Dashboard } from './pages/dashboard/dashboard';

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