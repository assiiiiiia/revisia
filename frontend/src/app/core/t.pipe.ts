import { Pipe, PipeTransform, inject } from '@angular/core';
import { I18n } from './i18n';

// usage in a template:  {{ 'login.email' | t }}   or   {{ 'quiz.count' | t: { n: 5 } }}
@Pipe({ name: 't', pure: false })
export class TPipe implements PipeTransform {
  private i18n = inject(I18n);

  transform(key: string, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }
}