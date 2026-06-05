export type Role = 'USER' | 'ADMIN';

export interface TUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}
