function publicEnv(key: string): string {
  return (process.env[key] as string) ?? '';
}

function requirePublicEnv(key: string): string {
  const val = publicEnv(key);
  if (!val) throw new Error(`[env] Missing required variable: ${key}`);
  return val;
}

export const Env = {
  COSMOS_TOKEN: publicEnv('EXPO_PUBLIC_COSMOS_TOKEN'),
} as const satisfies Record<string, string>;

export { requirePublicEnv };
