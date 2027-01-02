import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('Security configuration audit', () => {
  const rootDir = resolve(__dirname, '../..');

  it('enforces default deny-all and per-user ownership in firestore.rules', () => {
    const rules = readFileSync(resolve(rootDir, 'firestore.rules'), 'utf8');
    expect(rules).toContain("rules_version = '2';");
    expect(rules).toContain('request.auth != null && request.auth.uid == userId');
    expect(rules).toContain('allow read, write: if false;');
    expect(rules).toContain('hasOnly(fields)');
  });

  it('keeps local environment secrets out of Git via .gitignore', () => {
    const gitignore = readFileSync(resolve(rootDir, '.gitignore'), 'utf8');
    expect(gitignore).toContain('.env.local');
    expect(gitignore).toContain('.env');
  });

  it('configures security headers in firebase.json', () => {
    const firebaseConfig = readFileSync(resolve(rootDir, 'firebase.json'), 'utf8');
    expect(firebaseConfig).toContain('X-Content-Type-Options');
    expect(firebaseConfig).toContain('X-Frame-Options');
  });
});
