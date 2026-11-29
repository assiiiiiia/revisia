import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Attempt, Question, Quiz, QuizSummary, Role, StudentQuiz, User,QuizStats } from './models';
const GRAPHQL = 'http://localhost:8080/graphql';
const BASE = 'http://localhost:8080/api';

@Injectable({ providedIn: 'root' })
export class Api {
  private http = inject(HttpClient);

  register(body: { name: string; email: string; password: string; role: Role }) {
    return this.http.post<User>(`${BASE}/auth/register`, body);
  }

  login(body: { email: string; password: string }) {
    return this.http.post<User>(`${BASE}/auth/login`, body);
  }

  uploadCourse(file: File, difficulty: string, count: number, teacherId: number) {
    const form = new FormData();
    form.append('file', file);
    form.append('difficulty', difficulty);
    form.append('count', String(count));
    form.append('teacherId', String(teacherId));
    return this.http.post<Quiz>(`${BASE}/quizzes/upload`, form);
  }

  myQuizzes(teacherId: number) {
    return this.http.get<Quiz[]>(`${BASE}/quizzes?teacherId=${teacherId}`);
  }

  getQuiz(id: number) {
    return this.http.get<Quiz>(`${BASE}/quizzes/${id}`);
  }

  updateQuestion(quizId: number, q: Question) {
    const body = { text: q.text, options: q.options, correctIndex: q.correctIndex, explanation: q.explanation };
    return this.http.put<Quiz>(`${BASE}/quizzes/${quizId}/questions/${q.id}`, body);
  }

  deleteQuestion(quizId: number, questionId: number) {
    return this.http.delete<Quiz>(`${BASE}/quizzes/${quizId}/questions/${questionId}`);
  }

  publish(quizId: number) {
    return this.http.post<Quiz>(`${BASE}/quizzes/${quizId}/publish`, {});
  }
    publishedQuizzes() {
    return this.http.get<QuizSummary[]>(`${BASE}/quizzes/published`);
  }

  studentQuiz(id: number) {
    return this.http.get<StudentQuiz>(`${BASE}/quizzes/${id}/student`);
  }

  submitAttempt(body: { quizId: number; studentId: number; answers: { questionId: number; selectedIndex: number }[] }) {
    return this.http.post<Attempt>(`${BASE}/attempts`, body);
  }

  getAttempt(id: number) {
    return this.http.get<Attempt>(`${BASE}/attempts/${id}`);
  }

  myAttempts(studentId: number) {
    return this.http.get<Attempt[]>(`${BASE}/attempts?studentId=${studentId}`);
  }
  quizStats(quizId: number) {
    const query = `query($id: ID!) {
      quizStats(quizId: $id) {
        quizId attempts students average best worst
        distribution { label count }
        mostMissed { questionId text wrong total missRate }
      }
    }`;
    return this.http.post<{ data?: { quizStats: QuizStats }; errors?: unknown[] }>(
      GRAPHQL, { query, variables: { id: String(quizId) } });
  }
}