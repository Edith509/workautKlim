// src/utils/telegram.ts
import crypto from 'crypto';

/**
 * Проверяет telegram Web App initData согласно документации.
 * Возвращает распарсенный объект полей, если проверка успешна.
 * Бросает ошибку при некорректной подписи.
 */
export function verifyTelegramInitData(initData: string, botToken: string) {
  // initData — строка вида "key1=value1&key2=value2..."
  const params = new URLSearchParams(initData);

  const hash = params.get('hash');
  if (!hash) {
    throw new Error('Missing hash in initData');
  }

  // Собираем data_check_string
  const data: string[] = [];
  for (const [k, v] of params.entries()) {
    if (k === 'hash') continue;
    data.push(`${k}=${v}`);
  }

  data.sort();
  const dataCheckString = data.join('\n');

  // Ключ — sha256(botToken)
  const secretKey = crypto.createHash('sha256').update(botToken).digest();

  const hmac = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

  if (hmac !== hash) {
    throw new Error('Invalid initData hash');
  }

  // Вернём объект с данными
  const result: Record<string, string> = {};
  for (const [k, v] of params.entries()) {
    result[k] = v;
  }

  return result;
}
