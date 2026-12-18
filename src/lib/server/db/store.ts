import { DB_URL } from '$app/env/private';
import { drizzle } from 'drizzle-orm/libsql';

export const db = drizzle(DB_URL!);
