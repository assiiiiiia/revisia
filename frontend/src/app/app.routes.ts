import { Routes } from '@angular/router';

import { Login } from './pages/login/login';
import { TeacherLayout } from './layouts/teacher-layout/teacher-layout';
import { StudentLayout } from './layouts/student-layout/student-layout';
import { Teacher } from './pages/teacher/teacher';
import { Analytics } from './pages/analytics/analytics';
import { Review } from './pages/review/review';
import { Student } from './pages/student/student';
import { TakeQuiz } from './pages/take-quiz/take-quiz';
import { Result } from './pages/result/result';
import { studentGuard, teacherGuard } from './core/guards';

export const routes: Routes = [
  { path: '', component: Login },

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

  // every student page lives inside the student layout (top bar)
  {
    path: 'student',
    component: StudentLayout,
    canActivate: [studentGuard],
    children: [
      { path: '', component: Student },
      { path: 'quiz/:id', component: TakeQuiz },
      { path: 'result/:id', component: Result },
    ],
  },

  { path: '**', redirectTo: '' },
];