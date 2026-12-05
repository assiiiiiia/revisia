import { Routes } from '@angular/router';

import { Login } from './pages/login/login';
import { TeacherLayout } from './layouts/teacher-layout/teacher-layout';
import { Teacher } from './pages/teacher/teacher';
import { Analytics } from './pages/analytics/analytics';
import { Review } from './pages/review/review';
import { Student } from './pages/student/student';
import { TakeQuiz } from './pages/take-quiz/take-quiz';
import { Result } from './pages/result/result';
import { studentGuard, teacherGuard } from './core/guards';

export const routes: Routes = [
  { path: '', component: Login },

  // every teacher page lives inside the layout (sidebar + top bar)
  {
    path: 'teacher',
    component: TeacherLayout,
    canActivate: [teacherGuard],
    children: [
      { path: '', component: Teacher },
      { path: 'analytics', component: Analytics },
      { path: 'review/:id', component: Review },
    ],
  },

  { path: 'student', component: Student, canActivate: [studentGuard] },
  { path: 'student/quiz/:id', component: TakeQuiz, canActivate: [studentGuard] },
  { path: 'student/result/:id', component: Result, canActivate: [studentGuard] },

  { path: '**', redirectTo: '' },
];