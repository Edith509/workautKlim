// client/src/utils/telegram.ts
export function getTelegramWebApp() {
  if (typeof window === 'undefined') return null;
  // @ts-ignore
  return (window as any).Telegram?.WebApp || null;
}

export function isTelegramWebApp() {
  return !!getTelegramWebApp();
}
