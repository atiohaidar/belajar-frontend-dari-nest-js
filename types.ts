
export enum Role {
  ADMIN = 'admin',
  MEMBER = 'member',
}

export interface User {
  id: number;
  username: string;
  email?: string | null;
  role: Role;
}

export interface Todo {
  id: number;
  title: string;
  description?: string;
  isDone: boolean;
  user: User;
}

export interface Article {
  id: number;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  user: User;
}

export interface DecodedToken {
  username: string;
  sub: number;
  role: Role;
  iat: number;
  exp: number;
}

export interface UpdateProfilePayload {
    username?: string;
    email?: string;
    password?: string;
}
