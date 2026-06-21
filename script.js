/**
 * ============================================================
 *  QR Code Generator — script.js
 *  Author  : Dhruta Santosh Nalawade
 *  Email   : dhruta597@gmail.com
 *  Version : 1.0.0
 *
 *  TABLE OF CONTENTS
 *  ──────────────────────────────────────────────────────────
 *  1. DOM element references
 *  2. State management
 *  3. Core functions
 *     3a. generateQRCode()   — creates / recreates the QR code
 *     3b. downloadQRCode()   — converts canvas → PNG download
 *     3c. clearAll()         — resets the entire UI
 *     3d. showError()        — displays the empty-input error
 *     3e. hideError()        — hides the error message
 *     3f. showQRSection()    — fades in the QR output area
 *     3g. hideQRSection()    — hides the QR output area
 *  4. Event listeners
 *     4a. Generate button click
 *     4b. Clear button click
 *     4c. Download button click
 *     4d. Enter key in input field
 *     4e. Input typing — auto-hide error message
 *  5. Initialization
 * ============================================================
 */

'use strict';   // Enable strict mode to catch common mistakes early


/* ── 1. DOM ELEMENT REFERENCES ───────────────────────────── */
/*
  Cache references to every interactive DOM element.
  Querying the DOM once and caching the result is faster than
  calling document.getElementById / querySelector on every event.
*/

/** Text / URL input field */
const inputEl       = document.getElementById('qr-input');

/** Paragraph that shows "please enter a value" error */
const errorMsgEl    = document.getElementById('error-msg');

/** "Generate QR" button */
const btnGenerate   = document.getElementById('btn-generate');

/** "Clear" button */
const btnClear      = document.getElementById('btn-clear');

/** "Download PNG" button */
const btnDownload   = document.getElementById('btn-download');

/** The section that holds the QR frame + download button */
const qrSectionEl   = document.getElementById('qr-section');

/**
 * The <div> that qrcodejs will inject a <canvas> into.
 * ⚠️  qrcodejs completely owns this element — never add
 *     child nodes here manually.
 */
const qrContainerEl = document.getElementById('qr-canvas-container');


/* ── 2. STATE MANAGEMENT ──────────────────────────────────── */

/**
 * Holds the current QRCode instance created by qrcodejs.
 * We keep it in module scope so generateQRCode() can call
 * qrInstance.clear() before re-generating to avoid stacking
 * multiple canvases inside the container.
 *
 * @type {QRCode|null}
 */
let qrInstance = null;

/**
 * Tracks whether a QR code has been generated at least once.
 * Used to decide whether to show or hide the QR section.
 *
 * @type {boolean}
 */
let hasGenerated = false;


/* ── 3. CORE FUNCTIONS ────────────────────────────────────── */

/* ─── 3a. generateQRCode() ──────────────────────────────── */
/**
 * Reads the input, validates it, then creates (or re-creates)
 * a QR code using the qrcodejs library.
 *
 * qrcodejs API:
 *   new QRCode(element, options)
 *     element — DOM element to inject the <canvas> into
 *     options  — { text, width, height, colorDark, colorLight, ... }
 *
 * If qrInstance already exists, we call qrInstance.clear() to
 * remove the previous canvas, then makeCode(text) to draw a new one
 * in the same container — this avoids re-instantiating the library
 * on every generation and is more performant.
 */
function generateQRCode() {
  /* --- Validation --- */
  const rawText = inputEl.value.trim();

  if (!rawText) {
    /* Input is empty — show error and stop */
    showError();
    return;
  }

  /* Input is valid — make sure any previous error is hidden */
  hideError();

  /* --- Create or update the QR code --- */
  if (qrInstance === null) {
    /*
      First time — instantiate qrcodejs.
      Options:
        text        : the string to encode
        width/height: size in pixels of the generated canvas
        colorDark   : module (dark square) colour
        colorLight  : background colour
        correctLevel: error correction level
                      L = 7%  M = 15%  Q = 25%  H = 30%
                      Higher = more data redundancy, larger QR.
                      QRCode.CorrectLevel.H gives best scan reliability.
    */
    qrInstance = new QRCode(qrContainerEl, {
      text         : rawText,
      width        : 220,
      height       : 220,
      colorDark    : '#1e1b4b',   /* dark indigo — matches brand palette */
      colorLight   : '#ffffff',
      correctLevel : QRCode.CorrectLevel.H,
    });

  } else {
    /*
      Subsequent generations — update the existing instance.
      clear() removes the previous canvas from the DOM.
      makeCode() renders a fresh canvas for the new text.
      This is the recommended qrcodejs pattern for regeneration.
    */
    qrInstance.clear();
    qrInstance.makeCode(rawText);
  }

  /* --- Show the QR output section with fade-in animation --- */
  hasGenerated = true;
  showQRSection();
}


/* ─── 3b. downloadQRCode() ──────────────────────────────── */
/**
 * Converts the qrcodejs-generated <canvas> element into a
 * PNG data URL and triggers a browser file download.
 *
 * How it works:
 *  1. Find the <canvas> inside qrContainerEl (qrcodejs injects it).
 *  2. Call canvas.toDataURL('image/png') to get a base-64 PNG string.
 *  3. Create a temporary <a> element with href = data URL and
 *     download attribute = desired filename.
 *  4. Programmatically click it → browser starts the download.
 *  5. Remove the temporary <a> element from the DOM.
 */
function downloadQRCode() {
  /* Find the canvas injected by qrcodejs */
  const canvas = qrContainerEl.querySelector('canvas');

  if (!canvas) {
    /*
      Defensive guard — should never happen because the download
      button is only visible after a QR code is generated, but
      safe to handle gracefully.
    */
    console.warn('QR Code: canvas element not found. Cannot download.');
    return;
  }

  /* Convert canvas pixels → base-64 encoded PNG data URL */
  const pngDataUrl = canvas.toDataURL('image/png');

  /* Create a temporary invisible anchor element */
  const downloadLink    = document.createElement('a');
  downloadLink.href     = pngDataUrl;

  /* The filename the user will see in their Downloads folder */
  downloadLink.download = 'qrcode-by-dhruta.png';

  /* Attach, click, detach — the click triggers the download dialog */
  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);
}


/* ─── 3c. clearAll() ────────────────────────────────────── */
/**
 * Resets the entire UI back to its initial state:
 *   - Clears the input field
 *   - Hides the error message
 *   - Hides the QR output section
 *   - Destroys the qrcodejs canvas (clears the container)
 *   - Resets internal state variables
 */
function clearAll() {
  /* Clear the text field and return focus for immediate re-use */
  inputEl.value = '';
  inputEl.focus();

  /* Hide any visible error message */
  hideError();

  /* Hide the QR output section */
  hideQRSection();

  /* Destroy the qrcodejs canvas content */
  if (qrInstance !== null) {
    qrInstance.clear();    /* removes the <canvas> from the DOM */
    qrInstance = null;     /* allow garbage collection */
  }

  /* Reset state flag */
  hasGenerated = false;
}


/* ─── 3d. showError() ───────────────────────────────────── */
/**
 * Displays the empty-input error message.
 * Adds the "visible" CSS class which changes display:none → display:flex
 * and also triggers the shake animation via CSS.
 *
 * We force a class-toggle approach (remove then add) so the shake
 * animation re-plays even if the user clicks Generate multiple times
 * in a row without filling the input.
 */
function showError() {
  /* Remove first so the CSS animation restarts if already visible */
  errorMsgEl.classList.remove('visible');

  /*
    requestAnimationFrame defers the class addition to the next
    paint frame, ensuring the browser registers the class removal
    before adding it back — this restarts the CSS animation.
  */
  requestAnimationFrame(() => {
    errorMsgEl.classList.add('visible');
  });

  /* Announce to screen readers (aria-live="polite" on the element) */
  errorMsgEl.setAttribute('aria-hidden', 'false');
}


/* ─── 3e. hideError() ───────────────────────────────────── */
/**
 * Hides the error message by removing the "visible" class.
 */
function hideError() {
  errorMsgEl.classList.remove('visible');
  errorMsgEl.setAttribute('aria-hidden', 'true');
}


/* ─── 3f. showQRSection() ───────────────────────────────── */
/**
 * Makes the QR output section visible by adding the "visible" class.
 * CSS transitions on opacity and transform create the smooth
 * fade-in + slide-up entrance animation.
 */
function showQRSection() {
  qrSectionEl.classList.add('visible');
}


/* ─── 3g. hideQRSection() ───────────────────────────────── */
/**
 * Hides the QR output section by removing the "visible" class.
 * The CSS transition animates it back to opacity:0.
 */
function hideQRSection() {
  qrSectionEl.classList.remove('visible');
}


/* ── 4. EVENT LISTENERS ───────────────────────────────────── */

/* ─── 4a. Generate button click ────────────────────────── */
/**
 * Primary action — user clicks "Generate QR".
 */
btnGenerate.addEventListener('click', generateQRCode);


/* ─── 4b. Clear button click ────────────────────────────── */
/**
 * Reset action — user clicks "Clear".
 */
btnClear.addEventListener('click', clearAll);


/* ─── 4c. Download button click ─────────────────────────── */
/**
 * Download action — user clicks "Download PNG".
 */
btnDownload.addEventListener('click', downloadQRCode);


/* ─── 4d. Enter key in input field ─────────────────────── */
/**
 * Allow the user to press Enter as a shortcut for clicking "Generate QR".
 * We listen for keydown rather than keyup because it feels more
 * responsive (action fires on press, not release).
 *
 * We check event.key === 'Enter' for modern browsers.
 * event.preventDefault() stops any default form-submission behaviour
 * in case this input is ever wrapped in a <form> element.
 */
inputEl.addEventListener('keydown', function (event) {
  if (event.key === 'Enter') {
    event.preventDefault();
    generateQRCode();
  }
});


/* ─── 4e. Input typing → auto-hide error ─────────────────── */
/**
 * As soon as the user starts typing after seeing an error,
 * hide the error message automatically.
 * This provides immediate positive feedback that they've fixed
 * the problem — better UX than waiting for them to click Generate.
 *
 * We use the 'input' event (fires on every keystroke, paste, cut)
 * rather than 'keyup' so it also catches pasted content.
 */
inputEl.addEventListener('input', function () {
  if (inputEl.value.trim()) {
    hideError();
  }
});


/* ── 5. INITIALIZATION ────────────────────────────────────── */
/**
 * Called once after the DOM is fully ready (script has defer attribute
 * in index.html, so the DOM is guaranteed to be ready when this runs).
 *
 * Sets initial ARIA state for the hidden error message.
 */
(function init() {
  /* Error message starts hidden from screen readers too */
  errorMsgEl.setAttribute('aria-hidden', 'true');

  /*
    Optional: auto-focus the input on page load so the user can
    start typing immediately without clicking.
    We use a short timeout to allow any entrance animations
    to start rendering first, which prevents layout jank.
  */
  setTimeout(() => {
    inputEl.focus();
  }, 600);   /* 600 ms matches the longest CSS entrance animation */
})();
