export async function parseJsonSafe<T>(res: Response): Promise<{ data: T } | { error: string }> {
  const text = await res.text();
  if (!text.trim()) return { data: {} as T };
  try {
    return { data: JSON.parse(text) as T };
  } catch {
    return { error: `Resposta inválida da API (${res.status})` };
  }
}
