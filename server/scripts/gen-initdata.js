#!/usr/bin/env node
// Simple helper: generate a Telegram initData string for local testing
// Usage: BOT_TOKEN=... node scripts/gen-initdata.js --id=12345 --username=test --first_name=Ivan --last_name=Petrov

const crypto = require('crypto');
const qs = require('querystring');

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest();
}

function hmacSha256(key, data) {
  return crypto.createHmac('sha256', key).update(data).digest('hex');
}

function parseArgs() {
  const args = process.argv.slice(2);
  const out = {};
  for (const a of args) {
    const m = a.match(/^--([^=]+)=(.*)$/);
    if (m) out[m[1]] = m[2];
  }
  return out;
}

(async function main() {
  const envToken = process.env.BOT_TOKEN;
  if (!envToken) {
    console.error('BOT_TOKEN env var is required');
    process.exit(2);
  }

  const args = parseArgs();
  const id = args.id || args.telegramId || '123456';
  const username = args.username || 'testuser';
  const first_name = args.first_name || 'Test';
  const last_name = args.last_name || 'User';
  const auth_date = Math.floor(Date.now() / 1000);

  const params = {
    id: String(id),
    username,
    first_name,
    last_name,
    auth_date: String(auth_date),
  };

  // Build data_check_string
  const kv = [];
  for (const k of Object.keys(params)) {
    kv.push(`${k}=${params[k]}`);
  }
  kv.sort();
  const dataCheckString = kv.join('\n');

  const secretKey = sha256(envToken);
  const hash = hmacSha256(secretKey, dataCheckString);

  const all = Object.assign({}, params, { hash });
  const initData = Object.entries(all).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');

  console.log(initData);
})();