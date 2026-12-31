# Form Validation Demo

A registration form that checks every field **live as you type** — full name,
username, email, Pakistani mobile number, date of birth, city, password
strength, confirm password and terms agreement — with a progress checklist
and a success summary when everything is valid.
Built with **HTML, CSS, Bootstrap 5 and vanilla JavaScript** (no frameworks,
no build step, no backend).

![Tech](https://img.shields.io/badge/HTML-CSS-Bootstrap_5-JavaScript-blue)

## Features

- **Live validation** — green ✓ when a field is valid, red ✗ with a plain
  explanation of exactly what to fix; checks run on every keystroke and
  cross-check each other (changing the password re-checks the confirm field)
- **Full name** — first + last name, letters/spaces/hyphens/apostrophes only
- **Username** — 4–20 characters, starts with a letter, letters/numbers/
  dots/underscores, no doubled or trailing dot/underscore, reserved names
  (`admin`, `root`, …) rejected
- **Email** — one `@`, valid local part (no leading/trailing/doubled dots),
  complete domain with a real ending like `.com` or `.pk`
- **Pakistani mobile** — accepts `0300-1234567`, `03001234567` or
  `+92 300 1234567`, normalises to `03XX-XXXXXXX`, rejects landlines
- **Date of birth** — real calendar dates only (31 February is refused),
  not in the future, age must be 13–100, age shown live
- **City** — select from 8 Pakistani cities plus Other
- **Password strength meter** — Weak / Fair / Good / Strong / Very strong
  with a live checklist (length, lowercase, uppercase, number, symbol);
  Show/Hide toggle; at least 8 characters and 3 character types; common
  passwords and passwords containing your name, username or email rejected
- **Confirm password** — must match exactly, re-checked live
- **Registration progress** — progress bar + checklist of all 9 fields
- **Smart submit** — with mistakes, it reports how many fields need
  attention and jumps to (and shakes) the first one; when valid, a success
  summary shows exactly what would be saved
- **Privacy by design** — nothing is sent anywhere and nothing is stored:
  the password is never shown in the summary and never put in localStorage
- **Fill sample data / Clear form / Edit details / Register another**
- **Accessible** — labels, `aria-invalid`, live status region, keyboard
  friendly; **responsive** Bootstrap layout, `prefers-reduced-motion` respected

## Example

Press **Fill sample data** to load a fictional valid registration
(Ahmed Raza, @ahmed.raza, 0300-1234567, Gujrat) — progress reaches 9 of 9
(100%) and **Create account** shows the success summary. Try breaking a
field (e.g. remove the `@` from the email) to see the live error.

## How to run

Open `index.html` in any browser. Bootstrap 5 loads from a CDN, so an
internet connection is needed for the full styling; the validation itself
is plain JavaScript in `script.js` and works regardless.

## Tests

The validation logic is kept separate from the DOM code and unit-tested:

```
node test_validation.js
```

95 checks cover every field rule, phone normalisation, age boundaries,
password strength bands, personal-info rejection and whole-form progress.

## Files

| File | Purpose |
|---|---|
| `index.html` | Page structure (Bootstrap 5) |
| `style.css` | Navy/teal/orange theme |
| `script.js` | Validation logic + live UI wiring |
| `test_validation.js` | Node logic tests (95 checks) |

Built by **Muhammad Zubair** as part of a daily GitHub portfolio series.
