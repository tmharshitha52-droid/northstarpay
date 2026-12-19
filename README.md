# NorthStarPay

NorthStarPay is a responsive React payment gateway interface built for a frontend internship assignment. It demonstrates card entry, client-side validation, a simulated payment lifecycle, retry handling, and locally stored transaction history.

**This is a frontend payment simulation. No real payment is authorized and no money is transferred.** Do not enter real card information.

**Repository:** [github.com/LIKHITHT355/northstarpay](https://github.com/LIKHITHT355/northstarpay)  
**Live deployment:** No deployment URL is currently available to verify.

## Technology stack

- React and Vite, using plain JavaScript
- Plain CSS
- Zustand for shared payment and transaction state
- Browser `localStorage` for non-sensitive transaction history
- JavaScript `Promise`, `setTimeout`, and `AbortController` for the mock gateway

The app has no backend, payment SDK, router, HTTP client, or CSS framework.

## Implemented features

- Responsive checkout and transaction history for mobile and desktop
- Live card preview and card type detection for Visa, Mastercard, and Amex
- Real-time field validation, accessible error associations, and disabled Pay button until valid
- Five payment states: Idle, Processing, Success, Failed, and Timeout
- Mock gateway responses, a six-second cancellation deadline, and up to three attempts per transaction
- Retry with the original transaction ID and submitted payment details held temporarily in memory
- Persistent transaction history with retry deduplication, transaction details, and recovery after refresh
- Focus management when a payment result is shown and when transaction details are closed

## Installation and setup

Use Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Vite prints a local URL in the terminal. To build and preview the production bundle:

```bash
npm run build
npm run preview
```

## Project structure

```text
src/
  components/       Payment form, card preview, status, and transaction UI
  hooks/            Payment lifecycle and cleanup
  services/         Mock gateway independent of React and Zustand
  store/            Zustand payment and transaction state
  types/            Payment status constants
  utils/            Card formatting, validation, and storage helpers
  App.jsx           Page assembly and local form state
  App.css           Application styles and responsive layouts
  main.jsx          React entry point
README.md           Project setup and behavior
CODING_GUIDELINES.md
vercel.json         Vite build and output configuration for Vercel
```

## Payment lifecycle and mock gateway

The form and validation state live in React `useState`. Zustand holds the shared payment status, current transaction, attempts, messages, selection, and history. On a valid submission, the app creates a transaction ID with `crypto.randomUUID()`, captures the submitted amount, currency, and timestamp, records Processing, and calls the frontend mock gateway.

The gateway uses `Math.random()` and `setTimeout` to choose an outcome:

- 60% Success after 2 seconds
- 25% Failed with a friendly reason after 2 seconds
- 15% delayed response after 8 seconds

The frontend cancels requests after 6 seconds with `AbortController`. The delayed response is therefore displayed as Timeout during normal use. Business declines resolve as a normal gateway response; unexpected service errors are handled separately with a friendly connection message.

## Timeout, retry, and transaction ID handling

Failed and timed-out attempts can be retried up to three total attempts, including the first. The UI displays the current attempt count and disables retry while Processing, after Success, or when all attempts are used. Each attempt gets a fresh abort controller and timeout timer. Duplicate submissions are blocked.

Retries reuse the original transaction ID, amount, currency, timestamp, and temporary request payload. The history store updates the existing record by ID, so retries do not create duplicate rows. This is frontend transaction identification and history deduplication; there is no external payment service implementing server-side idempotency.

Card details are held only temporarily in browser memory to support the current payment and retries. They are cleared after success, final failure, or when starting a new payment.

## Transaction history and privacy

History is saved in `localStorage` and is limited to the same browser profile. Records contain the transaction ID, amount, currency, status, attempt count, creation and update times, and message. The storage helper validates records and stores only these allowed fields. It never stores the card number, CVV, expiry date, or cardholder name.

If a page refresh finds a record still marked Processing, it changes that record to Failed with an interruption message. Payments are never automatically resumed. Corrupted or unavailable browser storage is handled safely and may leave history empty or prevent an update from being saved.

## Fictional test data

Use these values for manual UI exploration only:

- Name: `Alex Example`
- Visa number: `4111 1111 1111 1111`
- Expiry: `12/30`
- CVV: `123`
- Amount: `25.50`
- Currency: `INR`

The card value is fictional test data; never use real card details in this demo.

## Assumptions and limitations

- Card validation is client-side only. Supported types are Visa, Mastercard, and Amex; all must pass the Luhn checksum. Mastercard detection covers prefixes 51–55 and 2221–2720.
- Expiry is entered as `MM/YY`; years are interpreted as 20YY. The current month is accepted.
- Amounts must be finite, positive, and have no more than two decimal places. Supported currencies are INR and USD.
- A modern browser with `crypto.randomUUID()` is required. Transaction history is local, can be cleared with browser storage, and is not synchronized across devices.
- This project does not provide a backend, real authorization, server-side validation, production payment security, or PCI compliance.

## Incomplete submission requirement

The assignment requires a deployed application and a live link. No live deployment URL was present in the project or could be verified, so deployment is unconfirmed. The repository link above was supplied for this project; its public accessibility was not independently verified.

The repository includes `vercel.json` configured to build with `npm run build` and publish `dist`. Deployment configuration does not confirm that a deployment has been completed.
