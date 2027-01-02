import { describe, expect, it } from 'vitest';
import rules from '../../firestore.rules?raw';
import gitignore from '../../.gitignore?raw';
import firebaseConfig from '../../firebase.json?raw';

describe('Security configuration audit', () => {
  it('enforces default deny-all and per-user ownership in firestore.rules', () => {
    expect(rules).toContain("rules_version = '2';");
    expect(rules).toContain('request.auth != null');
    expect(rules).toContain('isAuthenticated() && request.auth.uid == userId');
    expect(rules).toContain('allow read, write: if false;');
    expect(rules).toContain('hasOnly(fields)');
  });

  it('keeps local environment secrets out of Git via .gitignore', () => {
    expect(gitignore).toContain('.env.local');
    expect(gitignore).toContain('.env');
  });

  it('configures security headers in firebase.json', () => {
    expect(firebaseConfig).toContain('X-Content-Type-Options');
    expect(firebaseConfig).toContain('X-Frame-Options');
  });
});
