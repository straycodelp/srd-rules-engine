// Extracts the engine from Heroquill as it is now, with its history, into the local branch `upstream`, and lists what
// the commit checked out does not have yet. It merges nothing. Needs git-filter-repo (pip install git-filter-repo).
// Run: npm run upstream
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const UPSTREAM = 'https://github.com/Mystikal91/heroquill';
// Changing this list changes every extracted commit, and later updates would no longer merge.
const PATHS = [
  'LICENSE', 'src/engine/', 'src/data/', 'src/test/', 'data/srd52/', 'data/srd51/',
  'locales/en/srd52/', 'locales/it/srd52/', 'locales/en/srd51/',
];

const root = join(import.meta.dirname, '..');
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

try {
  git(root, 'filter-repo', '--version');
} catch {
  process.stderr.write('git-filter-repo is missing: pip install git-filter-repo\n');
  process.exit(1);
}

const dir = mkdtempSync(join(tmpdir(), 'heroquill-'));
try {
  git(dir, 'clone', '--quiet', '--single-branch', '--branch', 'main', '--no-tags', UPSTREAM, '.');
  const head = git(dir, 'log', '-1', '--format=%h %cs');
  const { version } = JSON.parse(git(dir, 'show', 'HEAD:package.json'));
  git(dir, 'filter-repo', '--force', '--refs', 'main', ...PATHS.flatMap((path) => ['--path', path]));
  // A fresh clone has the branch only on its remote.
  if (!git(root, 'branch', '--list', 'upstream')) git(root, 'branch', '--no-track', 'upstream', 'origin/upstream');
  // Without a leading +, git refuses anything but a continuation of the history already here.
  git(root, 'fetch', '--quiet', '--no-tags', dir, 'main:upstream');
  const commits = git(root, 'log', '--no-merges', '--format=%h %cs %s', 'HEAD..upstream');
  process.stdout.write(`Heroquill ${version}, ${head}\n`);
  process.stdout.write(commits ? `\n${commits}\n\nTo take them: git merge upstream\n` : 'nothing new for the engine\n');
} finally {
  rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
}
