import crypto from 'crypto';

function sha256(buf: string | Buffer) {
  return crypto.createHash('sha256').update(buf).digest();
}

function hmacSha256Hex(key: Buffer, data: string) {
  return crypto.createHmac('sha256', key).update(data).digest('hex');
}

export function generateTelegramInitData(params: {
  id: string | number;
  username?: string;
  first_name?: string;
  last_name?: string;
  auth_date?: number;
}, botToken: string) {
  const id = String(params.id);
  const username = params.username || 'devuser';
  const first_name = params.first_name || 'Dev';
  const last_name = params.last_name || 'User';
  const auth_date = params.auth_date || Math.floor(Date.now() / 1000);

  const kv: string[] = [
    `id=${id}`,
    `username=${username}`,
    `first_name=${first_name}`,
    `last_name=${last_name}`,
    `auth_date=${auth_date}`,
  ];
  kv.sort();
  const dataCheckString = kv.join('\n');

  const secretKey = sha256(botToken);
  const hash = hmacSha256Hex(secretKey, dataCheckString);

  const all = { id, username, first_name, last_name, auth_date: String(auth_date), hash } as Record<string, string>;

  const initData = Object.entries(all).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');

  return initData;
}
