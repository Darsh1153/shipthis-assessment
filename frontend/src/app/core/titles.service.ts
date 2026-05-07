import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import type { Title, TitlesListResponse } from './api.types';

@Injectable({ providedIn: 'root' })
export class TitlesService {
  constructor(private http: HttpClient) {}

  list(params: { page: number; pageSize: number; search?: string; type?: string }) {
    let httpParams = new HttpParams()
      .set('page', String(params.page))
      .set('pageSize', String(params.pageSize));

    if (params.search) httpParams = httpParams.set('search', params.search);
    if (params.type && params.type !== 'All') httpParams = httpParams.set('type', params.type);

    return this.http.get<TitlesListResponse>('/api/titles', { params: httpParams });
  }

  get(showId: string) {
    return this.http.get<Title>(`/api/titles/${encodeURIComponent(showId)}`);
  }
}
