import { Component, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TitlesService } from '../../core/titles.service';
import type { TitlesListResponse } from '../../core/api.types';

@Component({
  standalone: true,
  imports: [NgFor, NgIf, RouterLink, FormsModule],
  template: `
    <div class="mx-auto max-w-5xl px-4 py-10">
      <!-- Header -->
      <div class="mb-10">
        <h1 class="text-3xl font-semibold text-white">
          Browse
        </h1>

        <p class="mt-2 text-sm text-slate-400">
          Movies and TV shows from the FletNix catalog.
        </p>
      </div>

      <!-- Filters -->
      <div class="mb-10 flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          [(ngModel)]="search"
          (ngModelChange)="onSearchChange()"
          placeholder="Search titles..."
          class="h-11 flex-1 rounded-md border border-slate-800 bg-slate-900 px-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-slate-700 focus:outline-none"
        />

        <select
          [(ngModel)]="type"
          (ngModelChange)="reloadFromFirstPage()"
          class="h-11 rounded-md border border-slate-800 bg-slate-900 px-4 text-sm text-slate-100 focus:border-slate-700 focus:outline-none sm:w-40"
        >
          <option value="All">All</option>
          <option value="Movie">Movies</option>
          <option value="TV Show">TV Shows</option>
        </select>
      </div>

      <!-- Count -->
      <div
        *ngIf="summary() as s"
        class="mb-6 text-sm text-slate-500"
      >
        {{ s.total }} titles
      </div>

      <!-- Error -->
      <div
        *ngIf="error()"
        class="mb-6 rounded-md border border-red-900/30 bg-red-950/20 px-4 py-3 text-sm text-red-200"
      >
        {{ error() }}
      </div>

      <!-- Loading -->
      <div
        *ngIf="loading() && !response()"
        class="text-sm text-slate-500"
      >
        Loading...
      </div>

      <!-- Empty -->
      <div
        *ngIf="response() && !loading() && !items().length"
        class="py-16 text-center text-sm text-slate-500"
      >
        No titles found.
      </div>

      <!-- Movie List -->
      <div class="space-y-4">
        <a
          *ngFor="let t of items()"
          [routerLink]="['/titles', t.show_id]"
          class="block rounded-xl border border-slate-900 bg-slate-950 px-5 py-5 transition hover:border-slate-800"
        >
          <!-- Top -->
          <div class="flex items-start justify-between gap-4">
            <div class="min-w-0 flex-1">
              <!-- Title -->
              <h2
                class="truncate text-lg font-medium text-slate-100"
              >
                {{ t.title }}
              </h2>

              <!-- Meta -->
              <div class="mt-1 text-sm text-slate-500">
                {{ t.type }}

                <span *ngIf="t.release_year">
                  · {{ t.release_year }}
                </span>

                <span *ngIf="t.rating">
                  · {{ t.rating }}
                </span>
              </div>

              <!-- Description -->
              <p
                class="mt-3 line-clamp-2 text-sm leading-6 text-slate-400"
              >
                {{ t.description }}
              </p>
            </div>

            <!-- Arrow -->
            <div class="hidden text-slate-600 sm:block">
              →
            </div>
          </div>
        </a>
      </div>

      <!-- Pagination -->
      <div
        *ngIf="pageInfo() as p"
        class="mt-10 flex items-center justify-between"
      >
        <button
          (click)="prevPage()"
          [disabled]="p.page <= 1 || loading()"
          class="rounded-md border border-slate-800 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-900 disabled:opacity-40"
        >
          Previous
        </button>

        <div class="text-sm text-slate-500">
          Page {{ p.page }} of {{ p.totalPages }}
        </div>

        <button
          (click)="nextPage()"
          [disabled]="p.page >= p.totalPages || loading()"
          class="rounded-md border border-slate-800 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-900 disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  `,
})
export class TitlesComponent {
  private titles = inject(TitlesService);

  loading = signal(true);
  error = signal<string | null>(null);
  response = signal<TitlesListResponse | null>(null);

  search = '';
  type: 'All' | 'Movie' | 'TV Show' = 'All';

  private page = signal(1);
  private pageSize = 15;

  items = computed(() => this.response()?.items ?? []);

  pageInfo = computed(() => {
    const r = this.response();

    if (!r) return null;

    return {
      page: r.page,
      totalPages: r.totalPages,
    };
  });

  summary = computed(() => {
    const r = this.response();

    if (!r) return null;

    return {
      total: r.total,
    };
  });

  constructor() {
    void this.load();
  }

  onSearchChange() {
    this.reloadFromFirstPage();
  }

  reloadFromFirstPage() {
    this.page.set(1);
    void this.load();
  }

  prevPage() {
    this.page.update((p) => Math.max(1, p - 1));
    void this.load();
  }

  nextPage() {
    this.page.update((p) => p + 1);
    void this.load();
  }

  private async load() {
    this.loading.set(true);
    this.error.set(null);

    const page = this.page();

    this.titles
      .list({
        page,
        pageSize: this.pageSize,
        search: this.search.trim(),
        type: this.type,
      })
      .subscribe({
        next: (res) => {
          this.response.set(res);
          this.loading.set(false);
        },
        error: (e) => {
          this.loading.set(false);
          this.error.set(e?.error?.error || 'Failed to load titles');
        },
      });
  }
}