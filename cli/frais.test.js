const test = require('node:test'), assert = require('node:assert');
const { execFileSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const run = (...a) => execFileSync('node', [path.join(__dirname, 'frais.js'), ...a], { encoding: 'utf8', stdio: 'pipe' });

test('calcul : les soldes s’annulent et les parts font le total', () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'f-')), 's.json');
  fs.writeFileSync(f, run('exemple'));
  const r = JSON.parse(run('calcul', f, '--json'));
  const somme = o => Object.values(o).reduce((a, b) => a + b, 0);
  assert.ok(r.total > 0);
  assert.strictEqual(somme(r.owed), r.total);
  assert.strictEqual(somme(r.bal), 0);
});
test('peage : ville connue', () => assert.ok(JSON.parse(run('peage', 'Quimper', '--json')).km > 0));
test('erreurs', () => {
  assert.throws(() => run('peage', 'Nullepartville'));
  assert.throws(() => run('nimporte'));
});
