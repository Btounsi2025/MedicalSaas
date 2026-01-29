/**
 * Auth API - Mock Implementation
 */

import { UserRole } from '@/common/constants/enums';
import type { AuthUser, LoginCredentials } from '../types/auth.types';

// Mock Users
const MOCK_USERS: Record<string, AuthUser & { password: string }> = {
  'superadmin@tabibi.tn': {
    id: '0',
    email: 'superadmin@tabibi.tn',
    firstName: 'Super',
    lastName: 'Admin',
    fullName: 'Super Admin',
    role: UserRole.SuperAdmin,
    customerId: null,
    phone: null,
    password: 'password',
  },
  'medecin@tabibi.tn': {
    id: '1',
    email: 'medecin@tabibi.tn',
    firstName: 'Dr. Amine',
    lastName: 'Tounsi',
    fullName: 'Dr. Amine Tounsi',
    role: UserRole.Admin,
    customerId: 'cust-001',
    phone: '71 111 222',
    password: 'password',
  },
  'admin@tabibi.tn': {
    id: '2',
    email: 'admin@tabibi.tn',
    firstName: 'Sarra',
    lastName: 'Secrétaire',
    fullName: 'Sarra Secrétaire',
    role: UserRole.Secretary,
    customerId: 'cust-001',
    phone: '71 333 444',
    password: 'password',
  },
};

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const authApi = {
  async login(credentials: LoginCredentials): Promise<AuthUser> {
    await delay(1000); // Simulate network delay

    const user = MOCK_USERS[credentials.email.toLowerCase()];

    if (!user || user.password !== credentials.password) {
      throw { message: 'Email ou mot de passe incorrect', errorCode: 1001 };
    }

    // Return user without password
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  },

  async logout(): Promise<void> {
    await delay(300);
    // In real app, would invalidate session/token
  },

  async getCurrentUser(): Promise<AuthUser | null> {
    await delay(200);
    // In real app, would validate token and return user
    const storedUser = localStorage.getItem('auth_user');
    if (storedUser) {
      return JSON.parse(storedUser);
    }
    return null;
  },
};
