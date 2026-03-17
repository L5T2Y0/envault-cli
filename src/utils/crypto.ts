import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'crypto';
import { homedir } from 'os';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const ALGORITHM = 'aes-256-cbc';
const KEY_LENGTH = 32;
const IV_LENGTH = 16;

function getKeyPath(): string {
  const envaultDir = join(homedir(), '.envault');
  if (!existsSync(envaultDir)) {
    mkdirSync(envaultDir, { recursive: true });
  }
  return join(envaultDir, '.key');
}

function getOrCreateKey(): Buffer {
  const keyPath = getKeyPath();
  
  if (existsSync(keyPath)) {
    return readFileSync(keyPath);
  }
  
  const key = randomBytes(KEY_LENGTH);
  writeFileSync(keyPath, key, { mode: 0o600 });
  return key;
}

export function encrypt(text: string): string {
  const key = getOrCreateKey();
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  return iv.toString('hex') + ':' + encrypted;
}

export function decrypt(text: string): string {
  const key = getOrCreateKey();
  const parts = text.split(':');
  const iv = Buffer.from(parts[0], 'hex');
  const encrypted = parts[1];
  
  const decipher = createDecipheriv(ALGORITHM, key, iv);
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}
