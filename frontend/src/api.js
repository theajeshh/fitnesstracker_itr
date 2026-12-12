export async function request(path, { method = "GET", body } = {}) {
  const response = await fetch(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const payload = await response.json().catch(() => ({}));
  return {
    ok: response.ok && payload.success !== false,
    status: response.status,
    message: payload.message || "Something went wrong.",
    data: payload.data,
  };
}
