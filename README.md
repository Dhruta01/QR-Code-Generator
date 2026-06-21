# 🔲 QR Code Generator

A **modern, professional, and fully browser-based** QR Code Generator built with plain **HTML**, **CSS**, and **JavaScript** — no frameworks, no paid APIs, no build step required.

> **Created by** Dhruta Santosh Nalawade  
> **Email:** dhruta597@gmail.com  
> **Live demo:** Open `index.html` directly in any modern browser.

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔗 Text & URL encoding | Encode any text, URL, email, phone number, etc. |
| ⚡ Instant generation | QR renders immediately on button click or Enter key |
| 💾 PNG download | Download the QR code as a high-quality PNG file |
| 🧹 Clear / reset | One-click reset for input and QR output |
| ⚠️ Validation | Animated error message when input is empty |
| ⌨️ Keyboard friendly | Press **Enter** to generate — no mouse required |
| ♿ Accessible | ARIA labels, `role="alert"`, `aria-live` regions |
| 📱 Responsive | Works on all screen sizes from 320 px upward |
| 🎨 Premium UI | Glassmorphism card, gradient background, animated orbs |

---

## 📁 Project Structure

```
QR-Code-Generator/
├── index.html   ← Semantic HTML structure + CDN links
├── style.css    ← Full design system (tokens, components, animations)
├── script.js    ← All app logic (QR generation, download, events)
└── README.md    ← This file
```

---

## 🚀 How to Run

**No installation. No server. No build tools.**

1. Download or clone this folder.
2. Double-click `index.html` — it opens in your browser.
3. Done!

> ⚠️ You need an internet connection on first load for the Google Fonts, Font Awesome icons, and the qrcodejs library (all loaded from free CDNs). After that first load, fonts and icons may be cached by the browser.

---

## 📚 Libraries Used

All libraries are **free, open-source**, and loaded via public CDNs — no API keys, no accounts.

| Library | Purpose | License |
|---|---|---|
| [qrcodejs](https://github.com/davidshimjs/qrcodejs) | QR Code generation | MIT |
| [Font Awesome 6 Free](https://fontawesome.com) | Icons (link, download, bolt…) | MIT / SIL |
| [Google Fonts](https://fonts.google.com) | Inter + Outfit typefaces | SIL OFL |

---

## 🧠 Code Explanation

### `index.html`

The HTML file is structured around three semantic regions:

```
<header class="hero">         ← Badge + heading + subtitle
<section class="card">        ← Input + buttons + QR output area
<footer class="footer">       ← Author credit + Digital Heroes CTA
```

Key decisions:
- **Single `<h1>`** per page — required for SEO and screen readers.
- **`defer` on `<script>` tags** — ensures the DOM is fully parsed before JS runs, so `getElementById` always finds its targets.
- **`aria-live="polite"` on the QR section and error message** — screen readers announce changes without interrupting the user.
- **`rel="noopener noreferrer"` on external links** — security best practice; prevents the new tab from accessing `window.opener`.

---

### `style.css`

The CSS is organised into 14 clearly numbered sections:

#### Design Tokens (`:root`)
All colours, spacing, font names, border radii, shadows, and transition durations are defined as **CSS custom properties** (variables). Changing a single value updates the entire UI.

```css
--clr-accent-purple : #a855f7;
--sp-4              : 1rem;       /* 16 px */
--radius-lg         : 24px;
```

#### Glassmorphism Card
```css
backdrop-filter: blur(20px);
background     : rgba(255,255,255,0.07);
border         : 1px solid rgba(255,255,255,0.14);
```
The frosted-glass effect is achieved with `backdrop-filter: blur()` combined with a semi-transparent background. `-webkit-backdrop-filter` provides Safari support.

#### Animated Background Orbs
Two colour blobs are drawn via `body::before` and `body::after` — no extra HTML needed. They use `filter: blur(110px)` to feather the edges and a slow `orbFloat` keyframe animation to drift gently.

#### Entrance Animations
All major sections use **staggered `animation-delay`** values with `animation-fill-mode: both` so they appear to cascade in from top to bottom when the page loads.

#### Responsive Design
A single `@media (max-width: 480px)` block stacks the buttons vertically and reduces padding and font sizes for narrow screens.

---

### `script.js`

The JavaScript uses the **Module Pattern** (IIFE for `init()`) with clearly separated concerns:

#### 1 — DOM Caching
```js
const inputEl = document.getElementById('qr-input');
```
All DOM lookups happen once at module load and are stored in `const` variables — querying the DOM on every event would be slower.

#### 2 — State
```js
let qrInstance   = null;    // current QRCode object
let hasGenerated = false;   // have we generated at least once?
```

#### 3a — `generateQRCode()`
```
1. Read + trim the input value
2. If empty → showError() → return
3. If qrInstance is null → new QRCode(container, options)
   Else → qrInstance.clear() + qrInstance.makeCode(text)
4. showQRSection()
```
Using `qrInstance.makeCode()` instead of destroying and recreating `QRCode` is more efficient — the canvas element stays in the DOM and only its pixels are updated.

#### 3b — `downloadQRCode()`
```
1. querySelector('canvas') inside the container
2. canvas.toDataURL('image/png') → base-64 PNG string
3. Create temporary <a download="filename.png" href=dataUrl>
4. Append → click → remove
```
This triggers the native browser "Save file" behaviour without any server involvement.

#### 3c — `clearAll()`
```
1. inputEl.value = ''
2. hideError()
3. hideQRSection()
4. qrInstance.clear() + qrInstance = null
5. hasGenerated = false
```

#### 3d/3e — `showError()` / `hideError()`
`showError()` removes the `visible` class then re-adds it inside `requestAnimationFrame()`. This forces the browser to register the class removal as a separate paint frame, which **restarts the CSS shake animation** even if it was already playing.

#### 3f/3g — `showQRSection()` / `hideQRSection()`
Toggle the `.visible` class on `#qr-section`. The CSS transition on `opacity` and `transform` handles the fade-in + slide-up animation automatically.

#### 4 — Event Listeners
```
btnGenerate  click  → generateQRCode()
btnClear     click  → clearAll()
btnDownload  click  → downloadQRCode()
inputEl      keydown Enter → generateQRCode()
inputEl      input  → hideError() (if field not empty)
```

#### 5 — Initialization IIFE
```js
(function init() {
  errorMsgEl.setAttribute('aria-hidden', 'true');
  setTimeout(() => inputEl.focus(), 600);
})();
```
Auto-focuses the input after 600 ms — matching the longest entrance animation — so the user can start typing immediately without clicking.

---

## 🎨 Design System

| Token | Value |
|---|---|
| Background | 3-stop gradient: `#0f0c29 → #302b63 → #24243e` |
| Accent Purple | `#a855f7` |
| Accent Indigo | `#6366f1` |
| Accent Pink | `#ec4899` |
| Accent Green | `#10b981` |
| Heading font | Outfit 800 |
| Body font | Inter 400 / 600 |
| Card radius | 24 px |
| Button radius | 16 px |
| Hero CTA radius | 9999 px (pill) |

---

## 🔒 Security Notes

- **No data leaves the browser.** The QR code is generated entirely client-side using JavaScript.
- **No cookies, no tracking, no analytics.**
- External links use `rel="noopener noreferrer"` to prevent tab-napping.

---

## 🙏 Credits

| Resource | Link |
|---|---|
| qrcodejs library | https://github.com/davidshimjs/qrcodejs |
| jsDelivr CDN | https://www.jsdelivr.com |
| Font Awesome | https://fontawesome.com |
| Google Fonts | https://fonts.google.com |
| Digital Heroes Co | https://digitalheroesco.com |

---

## 📄 License

This project is released for personal and commercial use.  
QR Code library (qrcodejs) is MIT licensed.  
Font Awesome Free icons are MIT / SIL OFL licensed.  

---

*Built for Digital Heroes* ⚡ — [digitalheroesco.com](https://digitalheroesco.com)
