/* Pure generators, exported for Node tests and the browser. No network or persistence. */
(function (root) {
  'use strict';
  const SETS = Object.freeze({
    lower: 'abcdefghijklmnopqrstuvwxyz',
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    numbers: '0123456789',
    symbols: '!@#$%^&*()-_=+[]{}:,.?'
  });
  const SPACE = 0x100000000;

  // Rejection sampling avoids modulo bias when the range does not divide 2^32.
  function randomInt(max, crypto = root.crypto) {
    if (!Number.isSafeInteger(max) || max < 1 || max > SPACE) {
      throw new RangeError('Invalid random range.');
    }
    if (!crypto || typeof crypto.getRandomValues !== 'function') {
      throw new Error('Secure randomness unavailable. Use a modern browser.');
    }
    const limit = SPACE - (SPACE % max);
    const value = new Uint32Array(1);
    do { crypto.getRandomValues(value); } while (value[0] >= limit);
    return value[0] % max;
  }

  function generatePassword(length, selected, crypto = root.crypto) {
    if (!Number.isInteger(length) || length < 12 || length > 64) {
      throw new RangeError('Choose a length from 12 to 64.');
    }
    if (!Array.isArray(selected) || selected.length === 0 ||
        selected.some(key => !Object.prototype.hasOwnProperty.call(SETS, key))) {
      throw new Error('Select at least one valid character set.');
    }
    const groups = [...new Set(selected)].map(key => SETS[key]);
    const alphabet = groups.join('');
    // Draw uniformly from the full alphabet, reject candidates missing a selected
    // group. Conditional on acceptance, every allowed password is equally likely.
    for (;;) {
      const password = Array.from({length}, () => alphabet[randomInt(alphabet.length, crypto)]).join('');
      if (groups.every(group => [...password].some(ch => group.includes(ch)))) return password;
    }
  }

  function generatePassphrase(count, words, crypto = root.crypto) {
    if (!Number.isInteger(count) || count < 6 || count > 10) {
      throw new RangeError('Choose 6 to 10 words.');
    }
    if (!Array.isArray(words) || words.length !== 7776 || new Set(words).size !== 7776 ||
        words.some(word => typeof word !== 'string' || !/^[a-z]+(?:-[a-z]+)?$/.test(word))) {
      throw new Error('Passphrase wordlist unavailable or invalid.');
    }
    // A space is unambiguous even for hyphenated words in the EFF list.
    return Array.from({length: count}, () => words[randomInt(words.length, crypto)]).join(' ');
  }

  const api = Object.freeze({SETS, randomInt, generatePassword, generatePassphrase});
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SecurePass = api;
})(globalThis);
