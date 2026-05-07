import { Component, computed, inject, signal } from '@angular/core';
import { NgIf } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TitlesService } from '../../core/titles.service';
import type { Title } from '../../core/api.types';

@Component({
  standalone: true,
  imports: [NgIf, RouterLink],
  template: `
    <a routerLink="/titles" class="text-sm text-indigo-300 hover:text-indigo-200">← Back to list</a>

    <div *ngIf="error()" class="mt-4 rounded-md bg-rose-950/40 px-3 py-2 text-sm text-rose-200 ring-1 ring-rose-900">
      {{ error() }}
    </div>

    <div *ngIf="loading()" class="mt-4 text-sm text-slate-300">Loading…</div>

    <div *ngIf="title() as t" class="mt-6 rounded-xl border border-slate-800 bg-slate-950 p-6">
      <div class="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 class="text-2xl font-semibold">{{ t.title }}</h1>
          <div class="mt-1 text-sm text-slate-400">{{ t.type }} · {{ t.release_year || '—' }} · {{ t.rating || 'NR' }}</div>
        </div>
        <div class="text-sm text-slate-400">{{ t.duration }}</div>
      </div>

      <p class="mt-4 text-slate-200">{{ t.description }}</p>

      <dl class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <dt class="text-xs uppercase tracking-wide text-slate-400">Show ID</dt>
          <dd class="mt-1 text-sm text-slate-200">{{ t.show_id }}</dd>
        </div>
        <div>
          <dt class="text-xs uppercase tracking-wide text-slate-400">Listed In</dt>
          <dd class="mt-1 text-sm text-slate-200">{{ t.listed_in || '—' }}</dd>
        </div>
        <div>
          <dt class="text-xs uppercase tracking-wide text-slate-400">Director</dt>
          <dd class="mt-1 text-sm text-slate-200">{{ t.director || '—' }}</dd>
        </div>
        <div>
          <dt class="text-xs uppercase tracking-wide text-slate-400">Cast</dt>
          <dd class="mt-1 text-sm text-slate-200">{{ t.cast || '—' }}</dd>
        </div>
        <div>
          <dt class="text-xs uppercase tracking-wide text-slate-400">Country</dt>
          <dd class="mt-1 text-sm text-slate-200">{{ t.country || '—' }}</dd>
        </div>
        <div>
          <dt class="text-xs uppercase tracking-wide text-slate-400">Date Added</dt>
          <dd class="mt-1 text-sm text-slate-200">{{ t.date_added || '—' }}</dd>
        </div>
      </dl>
    </div>
  `,
})
export class TitleDetailComponent {
  private route = inject(ActivatedRoute);
  private titles = inject(TitlesService);

  loading = signal(false);
  error = signal<string | null>(null);
  title = signal<Title | null>(null);

  showId = computed(() => this.route.snapshot.paramMap.get('showId') || '');

  constructor() {
    void this.load();
  }

  private async load() {
    const showId = this.showId();
    if (!showId) return;

    this.loading.set(true);
    this.error.set(null);

    this.titles.get(showId).subscribe({
      next: (t) => {
        this.title.set(t);
        this.loading.set(false);
      },
      error: (e) => {
        this.loading.set(false);
        this.error.set(e?.error?.error || 'Failed to load title');
      },
    });
  }
}
