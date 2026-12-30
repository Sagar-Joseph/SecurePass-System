const test = require('node:test');
const assert = require('node:assert/strict');
const { webcrypto } = require('node:crypto');
const fs = require('node:fs');
const { SETS, randomInt, generatePassword, generatePassphrase } = require('./generator.js');
require('./wordlist.js');
const words = globalThis.SECUREPASS_WORDS;

function scripted(...values) {
  let i = 0;
  return { getRandomValues(array) {
    assert.ok(i < values.length, 'Scripted random input exhausted');
    array[0] = values[i++];
    return array;
  }};
}

test('randomInt rejects biased tail instead of using modulo directly', () => {
  assert.equal(randomInt(3, scripted(0xffffffff, 5)), 2);
  assert.equal(randomInt(1, scripted(0xffffffff)), 0);
});
test('randomInt rejects invalid range and unavailable secure randomness', () => {
  for (const n of [0,-1,1.1,Infinity,2**32+1]) assert.throws(() => randomInt(n, webcrypto), RangeError);
  assert.throws(() => randomInt(2, null), /Secure randomness/);
});
test('secure random password includes each of the selected character sets only', () => {
  const keys = Object.keys(SETS);
  for (let mask=1; mask<16; mask++) {
    const chosen = keys.filter((_,i) => mask & (1 << i));
    const alphabet = chosen.map(key => SETS[key]).join('');
    for (const len of [12,20,64]) {
      const pass = generatePassword(len, chosen, webcrypto);
      assert.equal(pass.length,len);
      assert.ok([...pass].every(ch => alphabet.includes(ch)));
      assert.ok(chosen.every(key => [...pass].some(ch => SETS[key].includes(ch))));
    }
  }
});
test('invalid password options fail closed', () => {
  for (const len of [0,11,65,15.5,NaN]) assert.throws(() => generatePassword(len,['lower'],webcrypto), RangeError);
  for (const opts of [[],null,['wrong'],['__proto__']]) assert.throws(() => generatePassword(20,opts,webcrypto));
  assert.throws(() => generatePassword(20,['lower'],null), /Secure randomness/);
});
test('wordlist has all 7776 unique entries and six-word default', () => {
  assert.equal(words.length, 7776);
  assert.equal(new Set(words).size, 7776);
  assert.ok(words.every(word => /^[a-z]+(?:-[a-z]+)?$/.test(word)));
  const result = generatePassphrase(6,words,scripted(0,1,2,3,4,5));
  assert.deepEqual(result.split(' '), words.slice(0,6));
});
test('passphrases contain only wordlist entries, with requested count', () => {
  const set = new Set(words);
  for (const count of [6,8,10]) {
    const phrase = generatePassphrase(count, words, webcrypto).split(' ');
    assert.equal(phrase.length, count);
    assert.ok(phrase.every(word => set.has(word)));
  }
});
test('invalid passphrase input fails closed', () => {
  assert.throws(() => generatePassphrase(5,words,webcrypto), RangeError);
  assert.throws(() => generatePassphrase(11,words,webcrypto), RangeError);
  assert.throws(() => generatePassphrase(6,['foo'],webcrypto), /wordlist/);
  assert.throws(() => generatePassphrase(6,Array(7776).fill('foo'),webcrypto), /wordlist/);
});
test('production assets do not use insecure randomness, network APIs, credential saving or QR transmission', () => {
  const code = ['index.html','generator.js','app.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n');
  assert.doesNotMatch(code, /Math\.random\(|localStorage\.setItem\(|sessionStorage\.setItem\(|https?:\/\/|\bfetch\(|XMLHttpRequest|\.sendBeacon\(|qrserver\.com/);
  assert.match(code, /connect-src 'none'/);
  assert.match(code, /getRandomValues/);
  assert.doesNotMatch(code, /admin\s*\/\s*1234|type="password"/);
});
