export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  email: string;
  displayName: string;
  passwordHash: string;
  salt: string;
  role: UserRole;
  createdAt: string;
}
