import { test, expect, request } from '@playwright/test';

const API = process.env.E2E_API_URL ?? 'http://127.0.0.1:3100';

test('register/login and list titles with pagination and filters', async () => {
  const api = await request.newContext({ baseURL: API });

  const email = `u${Date.now()}@example.com`;
  const password = 'password123';

  const register = await api.post('/api/auth/register', {
    data: { email, password, age: 21 },
  });
  expect(register.ok()).toBeTruthy();
  const regBody = await register.json();
  expect(regBody.token).toBeTruthy();

  const token = regBody.token as string;

  const list = await api.get('/api/titles?page=1&pageSize=15', {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(list.ok()).toBeTruthy();
  const listBody = await list.json();
  expect(listBody.items.length).toBeLessThanOrEqual(15);
  expect(listBody.page).toBe(1);

  const search = await api.get('/api/titles?page=1&pageSize=15&search=Jane', {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(search.ok()).toBeTruthy();
  const searchBody = await search.json();
  expect(searchBody.items.some((i: any) => i.title.includes('Alpha'))).toBeTruthy();

  const filtered = await api.get('/api/titles?page=1&pageSize=15&type=TV%20Show', {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(filtered.ok()).toBeTruthy();
  const filteredBody = await filtered.json();
  expect(filteredBody.items.every((i: any) => i.type === 'TV Show')).toBeTruthy();
});

test('under-18 users do not see rating R', async () => {
  const api = await request.newContext({ baseURL: API });

  const email = `kid${Date.now()}@example.com`;
  const password = 'password123';

  const register = await api.post('/api/auth/register', {
    data: { email, password, age: 16 },
  });
  expect(register.ok()).toBeTruthy();
  const { token } = await register.json();

  const list = await api.get('/api/titles?page=1&pageSize=50', {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(list.ok()).toBeTruthy();
  const listBody = await list.json();
  expect(listBody.items.some((i: any) => String(i.rating).trim().toUpperCase() === 'R')).toBeFalsy();

  const detail = await api.get('/api/titles/s3', {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(detail.status()).toBe(403);
});
