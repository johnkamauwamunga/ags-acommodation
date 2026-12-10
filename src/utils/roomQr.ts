export function getRoomSelfServiceUrl(token: string): string {
  const baseUrl = (import.meta.env.VITE_APP_URL as string | undefined)?.trim()
  const origin = baseUrl ? baseUrl.replace(/\/+$/, '') : window.location.origin
  return `${origin}/self-service/check-in/${encodeURIComponent(token)}`
}
