import { API_BASE_URL } from '../constants';
import { Article, Todo, User, UpdateProfilePayload } from '../types';

class ApiService {
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem('token');
  }

  setToken(token: string | null) {
    this.token = token;
  }

  private async request<T,>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers = new Headers(options.headers || {});
    headers.set('Content-Type', 'application/json');

    if (this.token) {
      headers.set('Authorization', `Bearer ${this.token}`);
    }

    const config: RequestInit = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'An unknown error occurred' }));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      if (response.status === 204 || response.status === 200 && response.headers.get('Content-Length') === '0') {
         // No content to parse, return an empty object or handle as needed
        return {} as T;
      }
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Auth
  login = (credentials: unknown) => this.request<{ accessToken: string }>('/auth/login', { method: 'POST', body: JSON.stringify(credentials) });
  register = (data: unknown) => this.request<any>('/auth/register', { method: 'POST', body: JSON.stringify(data) });
  getProfile = () => this.request<{ message: string, user: User }>('/auth/profile');
  updateProfile = (data: UpdateProfilePayload) => this.request<User>('/auth/profile', { method: 'PUT', body: JSON.stringify(data) });


  // Articles
  getArticles = async (): Promise<Article[]> => {
    const response = await this.request<{ data: Article[] } | Article[]>('/articles');
    if (Array.isArray(response)) {
      return response;
    }
    return response.data || [];
  };
  createArticle = (data: { title: string; content: string }) => this.request<Article>('/articles', { method: 'POST', body: JSON.stringify(data) });
  updateArticle = (id: number, data: { title?: string; content?: string }) => this.request<Article>(`/articles/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  deleteArticle = (id: number) => this.request<void>(`/articles/${id}`, { method: 'DELETE' });
  
  // Todos
  getTodos = async (): Promise<Todo[]> => {
    // The /todos endpoint can return a direct array, unlike /articles which is wrapped.
    // This handles both direct arrays and wrapped responses to be more robust.
    const response = await this.request<Todo[] | { data: Todo[] }>('/todos');
    if (Array.isArray(response)) {
      return response;
    }
    if (response && 'data' in response && Array.isArray(response.data)) {
        return response.data;
    }
    return [];
  };
  createTodo = (data: { title: string; description?: string }) => this.request<Todo>('/todos', { method: 'POST', body: JSON.stringify(data) });
  updateTodo = (id: number, data: { title?: string; description?: string, isDone?: boolean }) => this.request<Todo>(`/todos/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  deleteTodo = (id: number) => this.request<void>(`/todos/${id}`, { method: 'DELETE' });
}

export const apiService = new ApiService();