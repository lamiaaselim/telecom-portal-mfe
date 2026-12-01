import { Component, inject } from '@angular/core';

import { AuthService } from '@telecom-portal/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private auth = inject(AuthService);

  loginWithGoogle() {
    this.auth.loginWithGoogle();
  }
}
