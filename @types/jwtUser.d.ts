import { Role } from '@prisma/client';

export interface currentUser {
  id: string;
  role: Role;
}
