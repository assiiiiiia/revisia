import { Component } from '@angular/core';
import { TPipe } from '../../core/t.pipe';

@Component({
  selector: 'app-auth-illustration',
  imports: [TPipe],
  templateUrl: './auth-illustration.html',
  styleUrl: './auth-illustration.css',
})
export class AuthIllustration {}