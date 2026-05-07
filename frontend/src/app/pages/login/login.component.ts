import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgIf } from '@angular/common';
import { AuthService } from '../../core/auth.service';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, NgIf],
  template: `
    <div class="flex min-h-[85vh] items-center justify-center px-4">
      <div class="w-full max-w-sm">
        <!-- Heading -->
        <div class="mb-8">
          <h1 class="text-3xl font-semibold tracking-tight text-white">
            Welcome back
          </h1>

          <p class="mt-2 text-sm text-slate-400">
            Login to continue browsing FletNix.
          </p>
        </div>

        <!-- Form -->
        <form
          [formGroup]="form"
          (ngSubmit)="submit()"
          class="space-y-5"
        >
          <!-- Email -->
          <div>
            <label
              for="email"
              class="mb-2 block text-sm font-medium text-slate-300"
            >
              Email
            </label>

            <input
              id="email"
              type="email"
              formControlName="email"
              autocomplete="email"
              placeholder="Enter your email"
              class="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <!-- Password -->
          <div>
            <div class="mb-2 flex items-center justify-between">
              <label
                for="password"
                class="text-sm font-medium text-slate-300"
              >
                Password
              </label>

              <button
                type="button"
                class="text-sm text-slate-400 hover:text-slate-200"
              >
                Forgot?
              </button>
            </div>

            <input
              id="password"
              type="password"
              formControlName="password"
              autocomplete="current-password"
              placeholder="Enter your password"
              class="w-full rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <!-- Error -->
          <div
            *ngIf="error()"
            class="rounded-xl border border-rose-900 bg-rose-950/40 px-4 py-3 text-sm text-rose-200"
          >
            {{ error() }}
          </div>

          <!-- Button -->
          <button
            type="submit"
            [disabled]="form.invalid || loading()"
            class="w-full rounded-xl bg-white px-4 py-3 font-medium text-slate-900 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {{ loading() ? 'Signing in...' : 'Login' }}
          </button>
        </form>

        <!-- Footer -->
        <p class="mt-6 text-center text-sm text-slate-400">
          Don’t have an account?
          <a
            routerLink="/register"
            class="font-medium text-white hover:text-slate-300"
          >
            Register
          </a>
        </p>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  error = signal<string | null>(null);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  submit() {
    if (this.form.invalid) return;

    this.loading.set(true);
    this.error.set(null);

    const { email, password } = this.form.value;

    this.auth.login({
      email: email!,
      password: password!,
    }).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigateByUrl('/titles');
      },
      error: (e) => {
        this.loading.set(false);
        this.error.set(e?.error?.error || 'Login failed');
      },
    });
  }
}