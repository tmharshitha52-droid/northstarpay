# Project explanation for interviews

## What the project does

This is a small payment checkout demo. A user enters fictional card and purchase details, sees the card preview update, and can run a simulated payment. The app can show Success, Failed, or Timeout, and it keeps a small transaction history in the browser.

## Important files

- `src/main.jsx` starts React and renders the `App` component.
- `src/App.jsx` builds the page, owns the form fields with `useState`, connects the shared store, and passes values and event handlers to components.
- `src/App.css` contains the visual design, keyboard focus styles, disabled controls, and responsive rules.
- `src/components/PaymentForm.jsx` lays out the labelled inputs and Pay button.
- `src/components/CardInput.jsx` is a reusable input that connects labels and field errors for assistive technology.
- `src/components/CardPreview.jsx` shows the entered name, card number, expiry, and detected card type. It never shows CVV.
- `src/components/StatusScreen.jsx` shows the current result, retry count, and available actions. It moves keyboard focus to the status heading when the payment state changes.
- `src/components/TransactionHistory.jsx` lists saved transactions and lets a user select one.
- `src/components/TransactionDetails.jsx` presents the selected transaction. Closing the panel returns focus to the transaction that opened it.
- `src/hooks/usePayment.js` coordinates attempts, deadlines, retries, cancellation, stale-response protection, and temporary sensitive data.
- `src/services/mockGateway.js` simulates gateway outcomes without depending on React or Zustand.
- `src/store/paymentStore.js` holds global payment state and updates a transaction by ID so retries do not create duplicate rows.
- `src/types/paymentTypes.js` defines the five shared payment status strings.
- `src/utils/formatting.js` formats cards, expiry dates, CVV, amounts, statuses, and timestamps.
- `src/utils/validation.js` contains one validator per form field, including a traditional-loop Luhn checksum.
- `src/utils/storage.js` reads and writes an allowlisted transaction shape and safely handles unavailable or malformed storage.

## How a payment works

1. Form values and touched fields stay local to `App`. The form validates them before enabling Pay.
2. `startPayment()` creates a random UUID and captures the amount, currency, and timestamp. Card details are kept only in memory for this flow.
3. `executePayment()` saves a Processing history record, creates a new `AbortController`, starts the six-second deadline, and awaits `mockGateway()`.
4. The gateway resolves Success or Failed, or takes eight seconds for its delayed outcome. The six-second front-end timer aborts that slow request and the hook displays Timeout.
5. `retryPayment()` is available for Failed or Timeout only. There are three total attempts. Each retry uses the same ID, amount, currency, timestamp, and payload, but gets a fresh controller and timer.
6. Every processing and outcome update goes through the store's add-or-update action. That action finds an existing ID with a `for` loop, places the updated row first, and persists only safe transaction fields.
7. Success, final failure, New Payment, or unmount cleanup clears the temporary payload. Refreshing never resumes a gateway request.

## State responsibilities

The React component owns data that belongs to the current form, such as card number and CVV. Zustand owns shared payment status, attempt count, transaction metadata, error information, selection, and transaction history. Local storage contains only the non-sensitive transaction history. The mock service receives the payload for simulation but does not log or persist it.

## Talking points

- The UI and payment simulation are separated into components, a hook, a service, and utilities.
- Validation returns friendly strings so the form can display errors without embedding rules in JSX.
- The payment hook protects against duplicate clicks and late responses from an older request.
- A retry is the same transaction, so the transaction ID and submitted purchase details remain fixed.
- The history serializer builds an explicit allowlist. This is how the app avoids saving card number, CVV, expiry, or cardholder name.
- The gateway percentages and timers are for demonstration only. This project must not be used to collect real payment details.

## Local commands

```bash
npm install
npm run dev
npm run build
npm run preview
```

There are no dedicated lint or test scripts configured in `package.json`.
