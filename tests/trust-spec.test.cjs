// Guards the Game Test Lab fixes: the build spec, tester review pack,
// public trust/money page, and shop-front findability must stay present
// and linked. Run: node tests/trust-spec.test.cjs
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let failed = 0;
const check = (name, cond) => { console.log((cond ? '  PASS  ' : '  FAIL  ') + name); if (!cond) failed++; };
const spec = read('docs/BUILD_SPEC.md');
check('spec: real storefront, not simulation', /not a simulation/.test(spec));
check('spec: core loop + monetisation + no fake seed', /core loop/i.test(spec) && /Monetisation/.test(spec) && /Never seed fake listings/.test(spec));
check('spec: 20-30 real-item launch gate', /20–30 real/.test(spec));
const review = read('docs/TESTER_REVIEW.md');
check('review pack: loop script, screenshots, device matrix', /End-to-end loop script/.test(review) && /Screenshots to supply/.test(review) && /device matrix/i.test(review));
const trust = read('web/trust.html');
check('trust page: seller, Stripe, no escrow, returns, support', /Diddlerrr/.test(trust) && /Stripe/.test(trust) && /no escrow/i.test(trust) && /Returns/.test(trust) && /\/support/.test(trust));
const index = read('web/index.html');
check('shop front links trust page', (index.match(/\/trust\.html/g) || []).length >= 3);
check('shop front: category filter + sort + result count', /id="category"/.test(index) && /id="sort"/.test(index) && /id="result-count"/.test(index));
check('shop front: honest empty states', /no placeholder stock/.test(index) && /No matches for that search/.test(index));
check('shop front: how-buying-works loop', /How buying works/.test(index));
const readme = read('README.md');
check('README links spec + review pack', /BUILD_SPEC\.md/.test(readme) && /TESTER_REVIEW\.md/.test(readme));
console.log(failed ? `\n${failed} FAIL` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
