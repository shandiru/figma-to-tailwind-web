export function resolveApiBase({ production, configured } = {}) {
  // Vercel can use its same-origin /api proxy; other hosts can point directly
  // to the API subdomain with VITE_API_URL.
  return (configured?.trim() || '/api').replace(/\/$/, '');
}
