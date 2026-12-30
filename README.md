# SecurePass / MyPass

A browser-based random password and passphrase generator by **Sagar Joseph** (BCA web stack development project). This security-focused revision replaces the earlier classroom dashboard's simulated authentication and unsafe password history.

**[Live demo](https://sagar-joseph.github.io/SecurePass-System/)**

## What it does

- Random passwords: 12–64 characters, with selectable lowercase, uppercase, digits and symbols. The default is 20 characters.
- Passphrases: six to ten independently selected words from the bundled 7,776-word EFF wordlist. Six words provide about 77.5 bits of generated entropy.
- No account, API, analytics or password storage. Generated text exists in page memory until cleared, replaced or the page is left.
- Copy on explicit request, clear, and light/dark themes.
- Responsive UI, labeled controls and keyboard focus states.

## Run locally

No build step, server account, API key or package installation is needed.

```sh
python -m http.server 8080 --bind 127.0.0.1
```

Open http://127.0.0.1:8080 in your browser. On Windows, use `py` in place of `python` if needed. The local server is for development, not for internet hosting.

To run the automated generator and asset tests with Node.js 20+:

```sh
node --test generator.test.cjs
```

## Security decisions

| Previous version | Revised version | Why |
|---|---|---|
| Math.random() | Web Crypto getRandomValues() with rejection sampling | Cryptographically secure, unbiased selection |
| Tiny three-word list | Local EFF large wordlist, six-word minimum | Larger independent search space |
| Hardcoded login and fake server status | No authentication or simulated server | A static page cannot protect a password vault |
| Stored plaintext history and text backup | No secret persistence or export | Avoid leaving copies of credentials behind |
| QR URL containing the password | Removed external QR and QR export | No disclosure to a third-party QR service |
| Inline JavaScript | Separate scripts and restrictive Content Security Policy | Reduce unexpected script execution and network activity |

The random generator draws a candidate uniformly, then retries unless every chosen character class appears. The result is uniform over accepted candidates. It fails closed if secure randomness is unavailable. The passphrase uses spaces so that hyphenated wordlist entries remain unambiguous.

## Security scope and limitations

This is an educational project, not an independently audited password manager. It cannot defend against malicious browser extensions, compromised devices, screenshots, clipboard history, or a compromised hosting origin. The download and QR features were deliberately removed; the page makes no promises of encryption or secure deletion from memory. The browser's explicit Copy action puts the secret on the system clipboard. Use a trusted password manager for actual credentials.

If you used the first version, its old browser storage may still contain plaintext passwords. On the same origin, the revised page detects the old history key and offers an explicit removal button. It never reads or exports the saved values. Rotate passwords that were used or sent in QR codes; clearing local history cannot revoke disclosures.

## Project structure

- index.html – user interface and Content Security Policy
- styles.css – responsive themes
- generator.js – independent, testable generation logic
- app.js – controls, output, clipboard and legacy-history removal
- wordlist.js – bundled EFF list, converted to a JavaScript array
- generator.test.cjs – Node's built-in test runner

## Sources and credits

- Password generator uses the browser's [Web Crypto getRandomValues API](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues).
- The [EFF large wordlist](https://www.eff.org/files/2016/07/18/eff_large_wordlist.txt) is by the Electronic Frontier Foundation. Source: [EFF's New Wordlists for Random Passphrases](https://www.eff.org/deeplinks/2016/07/new-wordlists-random-passphrases). Adapted by removing dice indices and converting the words to a JavaScript array. The source is licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) per EFF's [copyright policy](https://www.eff.org/copyright), unless otherwise noted.

Project code: MIT (see LICENSE). The EFF wordlist remains separately licensed as above.
