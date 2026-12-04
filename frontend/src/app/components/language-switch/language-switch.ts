import { Component, inject } from '@angular/core';
import { I18n } from '../../core/i18n';
import { Lang } from '../../core/translations';

@Component({
  selector: 'app-language-switch',
  templateUrl: './language-switch.html',
  styleUrl: './language-switch.css',
})
export class LanguageSwitch {
  i18n = inject(I18n);

  languages: { code: Lang; label: string; name: string }[] = [
    { code: 'en', label: 'EN', name: 'English' },
    { code: 'fr', label: 'FR', name: 'Français' },
  ];
}