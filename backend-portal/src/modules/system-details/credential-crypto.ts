import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto';

const CREDENTIAL_SECRET = process.env.CREDENTIAL_ENCRYPTION_KEY || 'change-me-in-production';

function deriveKey(secret: string): Buffer {
  return createHash('sha256').update(secret).digest();
}

export function encryptCredential(value: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', deriveKey(CREDENTIAL_SECRET), iv);
  const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return [iv.toString('base64'), authTag.toString('base64'), encrypted.toString('base64')].join('.');
}

export function decryptCredential(payload: string): string {
  const [ivRaw, authTagRaw, encryptedRaw] = payload.split('.');
  const decipher = createDecipheriv('aes-256-gcm', deriveKey(CREDENTIAL_SECRET), Buffer.from(ivRaw, 'base64'));
  decipher.setAuthTag(Buffer.from(authTagRaw, 'base64'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedRaw, 'base64')),
    decipher.final(),
  ]);

  return decrypted.toString('utf8');
}