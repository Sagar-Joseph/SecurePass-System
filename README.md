# SecurePass

A simple browser-based password and passphrase generator. A BCA project focused on secure randomness and keeping passwords private.

**[Try the live demo](https://sagar-joseph.github.io/SecurePass-System/)**

## Features

- Generate random passwords from 12 to 64 characters.
- Customize character types or create a six- to ten-word passphrase.
- Use Web Crypto for secure random generation.
- Copy or clear passwords without creating an account or saving password history.
- Light and dark themes with a responsive layout.

**Tech stack:** HTML, CSS, JavaScript, Web Crypto API.

## Run locally

From the project folder:

```sh
python -m http.server 8080 --bind 127.0.0.1
```

Open http://127.0.0.1:8080 in your browser.

This is an educational generator, not an audited password manager. Copied passwords may remain in your clipboard.

[Developer notes](docs/DEVELOPMENT.md) (testing, security decisions and previous-version migration).

## Credits

Original project by Sagar Joseph; improved with AI assistance.

Code: [MIT License](LICENSE). Passphrases use the [EFF large wordlist](https://www.eff.org/files/2016/07/18/eff_large_wordlist.txt), adapted under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
