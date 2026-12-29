// Read-only static checks for the decision center. No deployment or secrets.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync('decision-center/index.html', 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/i);
assert.ok(script, 'Inline application script exists');
new vm.Script(script[1], { filename: 'decision-center/index.html' });
for (const required of ['venueos_decision_center_v12','localStorage','匯出 JSON','匯入 JSON','V3.7.0','待查證','已驗證','有缺失']) {
  assert.ok(html.includes(required), 'Missing feature: ' + required);
}
assert.ok(!/<script[^>]+src\s*=\s*["']https?:/i.test(html), 'No remote scripts');
assert.ok(!/<form[^>]+action\s*=\s*["']https?:/i.test(html), 'No external form posting');
assert.ok(!/fetch\s*\(|XMLHttpRequest\s*\(/.test(script[1]), 'No remote API requests');
console.log('PASS: inline JS syntax, feature markers, no external scripts/forms/API calls');
console.log('NOTE: static smoke checks only; not browser E2E, access control, or backend regression.');
