import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import type { AuthResponse, AuthUser } from './api.types';

const STORAGE_KEY = 'fletnix_auth';

type StoredAuth = { token: string; user: AuthUser };

function loadStoredAuth(): StoredAuth | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredAuth;
    if (!parsed?.token || !parsed?.user?.email) return null;
    return parsed;
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private stored = signal<StoredAuth | null>(loadStoredAuth());

  token = computed(() => this.stored()?.token ?? null);
  user = computed(() => this.stored()?.user ?? null);
  isLoggedIn = computed(() => !!this.token());

  constructor(private http: HttpClient) {}

  register(payload: { email: string; password: string; age: number }) {
    return this.http.post<AuthResponse>('/api/auth/register', payload).pipe(
      tap((res) => this.setAuth(res))
    );
  }

  login(payload: { email: string; password: string }) {
    return this.http.post<AuthResponse>('/api/auth/login', payload).pipe(
      tap((res) => this.setAuth(res))
    );
  }

  logout() {
    this.stored.set(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  private setAuth(res: AuthResponse) {
    const v: StoredAuth = { token: res.token, user: res.user };
    this.stored.set(v);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(v));
  }
}
