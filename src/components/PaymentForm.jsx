import CardInput from './CardInput.jsx'

function PaymentForm({
  cardholderName,
  cardNumber,
  expiryDate,
  cvv,
  amount,
  currency,
  cardType,
  formattedAmount,
  errors,
  isFormValid,
  isProcessing,
  onNameChange,
  onCardNumberChange,
  onExpiryChange,
  onCvvChange,
  onAmountChange,
  onCurrencyChange,
  onFieldBlur,
  onPay,
}) {
  let cvvHint = '3 digits on the back'
  let currencyInvalidState
  let currencyDescription

  if (cardType === 'Amex') {
    cvvHint = '4 digits on the front'
  }

  if (errors.currency) {
    currencyInvalidState = 'true'
    currencyDescription = 'currency-error'
  }

  let payButtonLabel = `Pay ${formattedAmount}`
  if (isProcessing) {
    payButtonLabel = 'Processing payment…'
  }

  return (
    <section className="panel payment-panel" aria-labelledby="payment-heading" aria-busy={isProcessing}>
      <div className="panel-heading">
        <div>
          <h2 id="payment-heading">Payment details</h2>
          <p>Enter your card information to continue.</p>
        </div>
        <span className="card-mark" aria-hidden="true">▰</span>
      </div>

      <div className="demo-notice">
        <span className="notice-icon" aria-hidden="true">i</span>
        <p>Demo only. Use fictional details; no payment will be processed.</p>
      </div>

      <form className="payment-fields" aria-label="Payment details form">
        <CardInput
          id="cardholder-name"
          label="Name on card"
          placeholder="e.g. Alex Morgan"
          autoComplete="cc-name"
          value={cardholderName}
          onChange={onNameChange}
          onBlur={onFieldBlur}
          error={errors.cardholderName}
        />
        <CardInput
          id="card-number"
          label="Card number"
          placeholder="0000 0000 0000 0000"
          autoComplete="cc-number"
          inputMode="numeric"
          value={cardNumber}
          onChange={onCardNumberChange}
          onBlur={onFieldBlur}
          error={errors.cardNumber}
        />
        <div className="field-row">
          <CardInput
            id="card-expiry"
            label="Expiry date"
            placeholder="MM / YY"
            autoComplete="cc-exp"
            inputMode="numeric"
            value={expiryDate}
            onChange={onExpiryChange}
            onBlur={onFieldBlur}
            error={errors.expiryDate}
          />
          <CardInput
            id="card-cvv"
            label="CVV"
            placeholder="•••"
            autoComplete="cc-csc"
            inputMode="numeric"
            type="password"
            value={cvv}
            onChange={onCvvChange}
            onBlur={onFieldBlur}
            hint={cvvHint}
            error={errors.cvv}
          />
        </div>
        <div className="field-row amount-row">
          <CardInput
            id="payment-amount"
            label="Amount"
            type="number"
            placeholder="0.00"
            inputMode="decimal"
            value={amount}
            onChange={onAmountChange}
            onBlur={onFieldBlur}
            error={errors.amount}
          />
          <div className="field-group currency-group">
            <label className="field-label" htmlFor="currency">Currency</label>
            <select
              className="text-input currency-select"
              id="currency"
              name="currency"
              value={currency}
              onChange={onCurrencyChange}
              onBlur={onFieldBlur}
              aria-invalid={currencyInvalidState}
              aria-describedby={currencyDescription}
            >
              <option value="INR">INR · ₹</option>
              <option value="USD">USD · $</option>
            </select>
            {errors.currency && (
              <p className="field-message field-error" id="currency-error">
                {errors.currency}
              </p>
            )}
          </div>
        </div>

        <button
          className="pay-button"
          type="button"
          disabled={!isFormValid || isProcessing}
          onClick={onPay}
        >
          <span>{payButtonLabel}</span>
          <span aria-hidden="true">→</span>
        </button>
        <p className="form-footnote">
          By continuing, you agree to the demo checkout terms.
        </p>
      </form>
    </section>
  )
}

export default PaymentForm
