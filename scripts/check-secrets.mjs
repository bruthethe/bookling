#!/usr/bin/env node
// Zero-dependency leak check. Usage:
//   node scripts/check-secrets.mjs           -> scans staged files (pre-commit)
//   node scripts/check-secrets.mjs --all     -> scans every tracked + untracked (non-ignored) file
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';

const all = process.argv.includes('--all');
const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).split('\n').filter(Boolean);
const files = all
  ? git('ls-files', '--cached', '--others', '--exclude-standard')
  : git('diff', '--cached', '--name-only', '--diff-filter=ACM');

const BAD_NAMES = [/(^|\/)\.env(\..*)?$/i, /\.(pem|key|p12|pfx)$/i, /(^|\/)id_(rsa|ed25519)$/i];
const RULES = [
  ['GitHub token', /\b(gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/],
  ['API key (sk-/AKIA/AIza)', /\b(sk-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,})\b/],
  ['Private key block', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['Slack/Bearer token', /\b(xox[baprs]-[A-Za-z0-9-]{10,}|Bearer\s+[A-Za-z0-9._-]{20,})\b/],
  ['Claude/Anthropic link or id', /(claude\.ai|anthropic\.com|claude-artifact)/i],
  ['Local Windows path', /[A-Za-z]:\\Users\\|OneDrive/i],
  ['Hard-coded secret assignment', /\b(password|passwd|secret|api[_-]?key|token)\s*[:=]\s*['"][^'"\s]{8,}['"]/i],
];
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const EMAIL_OK = /@users\.noreply\.github\.com$/i;
// Files that legitimately describe these patterns.
const SELF = new Set(['scripts/check-secrets.mjs', '.gitignore']);

let bad = 0;
const fail = (f, n, why, ex) => { bad++; console.error(`  ${f}${n ? ':' + n : ''}  ${why}${ex ? '  -> ' + ex.slice(0, 60) : ''}`); };

for (const f of files) {
  if (BAD_NAMES.some(r => r.test(f))) fail(f, 0, 'forbidden file name');
  if (SELF.has(f)) continue;
  let buf;
  try { if (statSync(f).size > 2_000_000) continue; buf = readFileSync(f); } catch { continue; }
  if (buf.includes(0)) continue; // binary
  buf.toString('utf8').split('\n').forEach((line, i) => {
    for (const [why, re] of RULES) { const m = line.match(re); if (m) fail(f, i + 1, why, m[0]); }
    for (const m of line.match(EMAIL) || []) if (!EMAIL_OK.test(m)) fail(f, i + 1, 'e-mail address', m);
  });
}

if (bad) { console.error(`\ncheck-secrets: ${bad} problem(s). Commit blocked.`); process.exit(1); }
console.log(`check-secrets: ${files.length} file(s) clean.`);
