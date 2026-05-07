import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { NgIf } from '@angular/common';
import { AuthService } from './core/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, NgIf],
  template: `
    <div class="min-h-screen bg-slate-950 text-slate-100">
      <header class="border-b border-slate-800 bg-slate-950/80 backdrop-blur">
        <div class="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <a routerLink="/titles" class="text-lg font-semibold tracking-tight">FletNix</a>

          <div class="flex items-center gap-3" *ngIf="isLoggedIn(); else authLinks">
            <div class="text-sm text-slate-300">
              <span class="font-medium text-slate-100">{{ userEmail() }}</span>
              <span class="text-slate-400">·</span>
              <span>Age {{ userAge() }}</span>
            </div>
            <button
              type="button"
              class="rounded-md bg-slate-800 px-3 py-2 text-sm hover:bg-slate-700"
              (click)="logout()"
            >
              Logout
            </button>
          </div>

          <ng-template #authLinks>
            <div class="flex items-center gap-2">
              <a routerLink="/login" class="rounded-md px-3 py-2 text-sm hover:bg-slate-800">Login</a>
              <a
                routerLink="/register"
                class="rounded-md bg-indigo-500 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-400"
              >
                Register
              </a>
            </div>
          </ng-template>
        </div>
      </header>

      <main class="mx-auto max-w-5xl px-4 py-8">
        <router-outlet />
      </main>
    </div>
  `,
})
export class AppComponent {
  private auth = inject(AuthService);

  isLoggedIn = this.auth.isLoggedIn;
  userEmail = computed(() => this.auth.user()?.email ?? '');
  userAge = computed(() => this.auth.user()?.age ?? 0);

  logout() {
    this.auth.logout();
  }
}
