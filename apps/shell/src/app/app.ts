import { Component, inject, OnInit } from '@angular/core';

import { AuthService } from '@telecom-portal/auth';

import { AppLayout } from './layout/layout';

@Component({
  selector: 'app-root',
  imports: [AppLayout],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private auth = inject(AuthService);

  async ngOnInit() {
    await this.auth.loadUser();
  }
}
