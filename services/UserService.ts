import * as Crypto from 'expo-crypto';

import { getDb } from '@/lib/database';
import { User, UserRole } from '@/models/User';

type UserRow = {
  id: string;
  email: string;
  display_name: string;
  password_hash: string;
  salt: string;
  role: string;
  created_at: string;
};

function toUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    passwordHash: row.password_hash,
    salt: row.salt,
    role: row.role as UserRole,
    createdAt: row.created_at,
  };
}

async function hash(salt: string, password: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, salt + password);
}

function generateSalt(): string {
  return Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
}

export class UserService {
  static async initialize(): Promise<void> {
    const db = await getDb();
    const count = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) as n FROM users');
    if (!count || count.n === 0) {
      await UserService.create('admin@bruto.com', 'admin123', 'admin', 'Admin');
    }
  }

  static async getAll(): Promise<User[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<UserRow>('SELECT * FROM users ORDER BY created_at ASC');
    return rows.map(toUser);
  }

  static async findByEmail(email: string): Promise<User | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<UserRow>(
      'SELECT * FROM users WHERE LOWER(email) = LOWER(?)',
      [email],
    );
    return row ? toUser(row) : null;
  }

  static async findById(id: string): Promise<User | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<UserRow>('SELECT * FROM users WHERE id = ?', [id]);
    return row ? toUser(row) : null;
  }

  static async verify(email: string, password: string): Promise<User | null> {
    const user = await UserService.findByEmail(email);
    if (!user) return null;
    const h = await hash(user.salt, password);
    return h === user.passwordHash ? user : null;
  }

  static async create(
    email: string,
    password: string,
    role: UserRole = 'user',
    displayName = '',
  ): Promise<User> {
    const existing = await UserService.findByEmail(email);
    if (existing) throw new Error('E-mail já cadastrado');

    const salt = generateSalt();
    const passwordHash = await hash(salt, password);
    const user: User = {
      id: Crypto.randomUUID(),
      email: email.toLowerCase().trim(),
      displayName: displayName.trim() || email.split('@')[0],
      passwordHash,
      salt,
      role,
      createdAt: new Date().toISOString(),
    };
    const db = await getDb();
    await db.runAsync(
      `INSERT INTO users (id, email, display_name, password_hash, salt, role, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [user.id, user.email, user.displayName, user.passwordHash, user.salt, user.role, user.createdAt],
    );
    return user;
  }

  static async updatePassword(id: string, newPassword: string): Promise<void> {
    const salt = generateSalt();
    const passwordHash = await hash(salt, newPassword);
    const db = await getDb();
    await db.runAsync(
      'UPDATE users SET password_hash = ?, salt = ? WHERE id = ?',
      [passwordHash, salt, id],
    );
  }

  static async updateRole(id: string, role: UserRole): Promise<void> {
    const db = await getDb();
    await db.runAsync('UPDATE users SET role = ? WHERE id = ?', [role, id]);
  }

  static async updateDisplayName(id: string, displayName: string): Promise<void> {
    const db = await getDb();
    await db.runAsync('UPDATE users SET display_name = ? WHERE id = ?', [displayName, id]);
  }

  static async delete(id: string): Promise<void> {
    const db = await getDb();
    await db.runAsync('DELETE FROM users WHERE id = ?', [id]);
  }
}
