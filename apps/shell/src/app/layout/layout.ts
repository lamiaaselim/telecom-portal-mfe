import { Component, computed, inject } from '@angular/core';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';

import { filter, map, startWith } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

import { AuthService } from '@telecom-portal/auth';

import { Header } from '../components/header/header';
import { Sidebar } from '../components/sidebar/sidebar';
import { MobileNav } from '../components/mobile-nav/mobile-nav';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, Header, Sidebar, MobileNav],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class AppLayout {
  private router = inject(Router);
  private auth = inject(AuthService);

  private currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      startWith(this.router.url),
    ),
    {
      initialValue: this.router.url,
    },
  );

  readonly isAuthPage = computed(() => this.currentUrl().startsWith('/login'));
}
