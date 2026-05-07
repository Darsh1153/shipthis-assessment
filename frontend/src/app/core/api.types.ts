export interface AuthUser {
  email: string;
  age: number;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface Title {
  _id?: string;
  show_id: string;
  type: string;
  title: string;
  director: string;
  cast: string;
  country: string;
  date_added: string;
  release_year: number | null;
  rating: string;
  duration: string;
  listed_in: string;
  description: string;
}

export interface TitlesListResponse {
  items: Title[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}
