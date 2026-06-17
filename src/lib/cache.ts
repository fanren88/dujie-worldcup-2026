type CacheEntry<T> = { value: T; expiresAt: number };

const memoryCache = new Map<string, CacheEntry<unknown>>();

export async function cached<T>(
  key: string,
  ttlMs: number,
  loader: () => Promise<T>,
): Promise<{ data: T; cached: boolean }> {
  const existing = memoryCache.get(key) as CacheEntry<T> | undefined;
  if (existing && existing.expiresAt > Date.now()) {
    return { data: existing.value, cached: true };
  }
  const data = await loader();
  memoryCache.set(key, { value: data, expiresAt: Date.now() + ttlMs });
  return { data, cached: false };
}

export function clearMemoryCache(): void {
  memoryCache.clear();
}

export function memoryCacheSize(): number {
  return memoryCache.size;
}
