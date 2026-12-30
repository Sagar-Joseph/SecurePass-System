'use strict';
(() => {
  const byId = id => document.getElementById(id);
  const output = byId('displayBox');
  const status = byId('status');
  const copy = byId('copyBtn');
  const clear = byId('clearBtn');
  let current = '';
  let generation = 0;

  function setResult(value) {
    generation++;
    current = value;
    output.textContent = value || 'Click Generate';
    copy.disabled = clear.disabled = !value;
    if (!value) byId('strength').textContent = '';
  }

  function clearResult() {
    setResult('');
    status.textContent = 'Result cleared from the page. The clipboard is unchanged.';
  }

  function showMode() {
    const phrase = document.querySelector('input[name="mode"]:checked').value === 'phrase';
    byId('randomOptions').hidden = phrase;
    byId('phraseOptions').hidden = !phrase;
    setResult('');
    status.textContent = '';
  }

  function generate() {
    setResult('');
    status.textContent = '';
    try {
      const phrase = document.querySelector('input[name="mode"]:checked').value === 'phrase';
      if (phrase) {
        const count = Number(byId('wordCount').value);
        setResult(SecurePass.generatePassphrase(count, globalThis.SECUREPASS_WORDS));
        byId('strength').textContent = count + ' words • approximately ' + Math.floor(count * Math.log2(7776)) + ' bits of generated entropy';
      } else {
        const selected = [['lower','useLower'],['upper','useUpper'],['numbers','useNumber'],['symbols','useSymbol']]
          .filter(([,id]) => byId(id).checked).map(([key]) => key);
        const length = Number(byId('slider').value);
        setResult(SecurePass.generatePassword(length, selected));
        byId('strength').textContent = length + ' characters • ' + selected.length + ' selected character sets';
      }
      status.textContent = 'Generated locally. Not saved.';
    } catch (error) {
      status.textContent = error.message;
    }
  }

  async function copyText() {
    if (!current) return;
    const value = current;
    const started = generation;
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(value);
      if (generation === started) status.textContent = 'Copied. Paste into your password manager; clipboard history may retain it.';
    } catch {
      if (generation !== started) return;
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(output);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Automatic copy is unavailable. Select and copy manually.';
    }
  }

  function checkLegacy() {
    try {
      byId('legacyWarning').hidden = !Object.keys(localStorage).includes('myHistory');
    } catch {
      byId('legacyWarning').hidden = true;
    }
  }

  function purgeLegacy() {
    // This is the previous app's single known storage key. Never read or export its values.
    if (!window.confirm('Remove the old SecurePass password history from this browser? This cannot be undone.')) return;
    try {
      localStorage.removeItem('myHistory');
      checkLegacy();
      status.textContent = 'Old history removed. Rotate any passwords you previously used or shared.';
    } catch {
      status.textContent = 'Unable to remove old history. Use your browser site-data settings.';
    }
  }

  byId('slider').addEventListener('input', () => { byId('lenVal').textContent = byId('slider').value; setResult(''); status.textContent = ''; });
  byId('wordCount').addEventListener('input', () => { byId('wordVal').textContent = byId('wordCount').value; setResult(''); status.textContent = ''; });
  document.querySelectorAll('input[name="mode"]').forEach(input => input.addEventListener('change', showMode));
  document.querySelectorAll('.options input').forEach(input => input.addEventListener('change', () => { setResult(''); status.textContent = ''; }));
  byId('generateBtn').addEventListener('click', generate);
  copy.addEventListener('click', copyText);
  clear.addEventListener('click', clearResult);
  byId('purgeBtn').addEventListener('click', purgeLegacy);
  byId('themeBtn').addEventListener('click', () => {
    const light = document.body.classList.toggle('light');
    byId('themeBtn').setAttribute('aria-pressed', String(light));
    byId('themeBtn').textContent = light ? 'Dark mode' : 'Light mode';
  });
  window.addEventListener('pagehide', () => { setResult(''); status.textContent = ''; });
  checkLegacy();
})();
