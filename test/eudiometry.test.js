const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const E = require('../lib.js');

test('ten millilitres of methane take twenty of oxygen and give ten of carbon dioxide and twenty of steam', () => {
  const r = E.fromKnown({ reaction: 'methane-oxygen', gas: 'CH4', volumeMl: 10 });
  const used = Object.fromEntries(r.used.map(x => [x.gas, x.volumeMl]));
  const made = Object.fromEntries(r.made.map(x => [x.gas, x.volumeMl]));
  assert.strictEqual(used.O2, 20);
  assert.strictEqual(made.CO2, 10);
  assert.strictEqual(made.H2O, 20);
  assert.strictEqual(r.unitMl, 10);
});

test('the contraction counts the steam as a gas unless it is condensed', () => {
  const r = E.fromKnown({ reaction: 'methane-oxygen', gas: 'CH4', volumeMl: 10 });
  assert.strictEqual(r.contractionMl, 0, '30 in, 30 out while the steam is a gas');
  assert.strictEqual(r.contractionWithWaterCondensedMl, 20, '30 in, 10 out once the steam condenses');
});

test('ten of hydrogen need five of oxygen and leave fifteen of contraction with the steam condensed', () => {
  const r = E.fromKnown({ reaction: 'hydrogen-oxygen', gas: 'H2', volumeMl: 10 });
  const used = Object.fromEntries(r.used.map(x => [x.gas, x.volumeMl]));
  const made = Object.fromEntries(r.made.map(x => [x.gas, x.volumeMl]));
  assert.strictEqual(used.O2, 5);
  assert.strictEqual(made.H2O, 10);
  assert.strictEqual(r.contractionWithWaterCondensedMl, 15);
  assert.strictEqual(r.contractionMl, 5);
});

test('carbon monoxide burns in half its volume of oxygen to the same volume of carbon dioxide', () => {
  const r = E.fromKnown({ reaction: 'carbon-monoxide-oxygen', gas: 'CO', volumeMl: 20 });
  const used = Object.fromEntries(r.used.map(x => [x.gas, x.volumeMl]));
  const made = Object.fromEntries(r.made.map(x => [x.gas, x.volumeMl]));
  assert.strictEqual(used.O2, 10);
  assert.strictEqual(made.CO2, 20);
  assert.strictEqual(r.contractionMl, 10);
});

test('nitrogen and hydrogen combine three to one into two of ammonia', () => {
  const r = E.fromKnown({ reaction: 'nitrogen-hydrogen', gas: 'N2', volumeMl: 10 });
  const used = Object.fromEntries(r.used.map(x => [x.gas, x.volumeMl]));
  const made = Object.fromEntries(r.made.map(x => [x.gas, x.volumeMl]));
  assert.strictEqual(used.H2, 30);
  assert.strictEqual(made.NH3, 20);
  assert.strictEqual(r.contractionMl, 20);
});

test('when both gases are measured the smaller one decides', () => {
  const r = E.withBoth({ reaction: 'methane-oxygen', gasA: 'CH4', gasB: 'O2', volumeAMl: 10, volumeBMl: 15 });
  assert.strictEqual(r.limitingGas, 'O2');
  const made = Object.fromEntries(r.made.map(x => [x.gas, x.volumeMl]));
  assert.strictEqual(made.CO2, 7.5);
  assert.strictEqual(made.H2O, 15);
  const left = Object.fromEntries(r.leftOver.map(x => [x.gas, x.volumeMl]));
  assert.strictEqual(left.CH4, 2.5);
  assert.strictEqual(left.O2, 0);
});

test('with oxygen in excess the fuel is the one that runs out', () => {
  const r = E.withBoth({ reaction: 'methane-oxygen', gasA: 'CH4', gasB: 'O2', volumeAMl: 10, volumeBMl: 30 });
  assert.strictEqual(r.limitingGas, 'CH4');
  const left = Object.fromEntries(r.leftOver.map(x => [x.gas, x.volumeMl]));
  assert.strictEqual(left.O2, 10);
});

test('the reaction list carries the equations for the page', () => {
  const all = E.list();
  assert.ok(all.length >= 5);
  const methane = all.filter(x => x.key === 'methane-oxygen')[0];
  assert.strictEqual(methane.equation, 'CH4 + 2 O2 -> CO2 + 2 H2O');
});

test('bad input is refused with an Arabic message', () => {
  assert.throws(() => E.fromKnown({ reaction: 'nope', gas: 'CH4', volumeMl: 10 }), /مش معروف/);
  assert.throws(() => E.fromKnown({ reaction: 'methane-oxygen', gas: 'CO2', volumeMl: 10 }), /مش داخل/);
  assert.throws(() => E.fromKnown({ reaction: 'methane-oxygen', gas: 'CH4', volumeMl: 0 }), /أكبر من صفر/);
  assert.throws(() => E.withBoth({ reaction: 'methane-oxygen', gasA: 'CH4', gasB: 'CH4', volumeAMl: 1, volumeBMl: 1 }), /مختلفين/);
  assert.throws(() => E.fromKnown({ reaction: 'methane-oxygen', gas: 'CH4', volumeMl: 'abc' }), /رقم/);
});

test('the library works in a bare context with no module object', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'lib.js'), 'utf8');
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  assert.strictEqual(typeof ctx.Eudiometry.fromKnown, 'function');
  const r = ctx.Eudiometry.fromKnown({ reaction: 'hydrogen-chlorine', gas: 'H2', volumeMl: 10 });
  const made = Object.fromEntries(r.made.map(x => [x.gas, x.volumeMl]));
  assert.strictEqual(made.HCl, 20);
});

test('the page loads the same library the tests run', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(html.includes('lib.js'), 'the page must load lib.js');
  assert.ok(/Eudiometry\.(fromKnown|withBoth|list)/.test(html), 'the page must call the library');
});