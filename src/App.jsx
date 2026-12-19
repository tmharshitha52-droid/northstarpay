import { useRef, useState } from 'react'
import PaymentForm from './components/PaymentForm.jsx'
import CardPreview from './components/CardPreview.jsx'
import StatusScreen from './components/StatusScreen.jsx'
import TransactionHistory from './components/TransactionHistory.jsx'
import TransactionDetails from './components/TransactionDetails.jsx'
import {
  detectCardType,
  formatCurrencyAmount,
  formatCardNumber,
  formatCVV,
  formatExpiryDate,
} from './utils/formatting.js'
import {
  validateAmount,
  validateCardNumber,
  validateCurrency,
  validateCVV,
  validateExpiryDate,
  validateName,
} from './utils/validation.js'
import { usePaymentStore } from './store/paymentStore.js'
import usePayment from './hooks/usePayment.js'
import { PAYMENT_STATUS_IDLE } from './types/paymentTypes.js'
import './App.css'

const inputIdToFieldName = {
  'cardholder-name': 'cardholderName',
  'card-number': 'cardNumber',
  'card-expiry': 'expiryDate',
  'card-cvv': 'cvv',
  'payment-amount': 'amount',
  currency: 'currency',
}

function getVisibleError(fieldName, validationResults, touchedFields) {
  if (touchedFields[fieldName]) {
    return validationResults[fieldName]
  }

  return ''
}

function areAllFieldsValid(validationResults) {
  const fieldNames = Object.keys(validationResults)

  for (let index = 0; index < fieldNames.length; index += 1) {
    if (validationResults[fieldNames[index]] !== '') {
      return false
    }
  }

  return true
}

function formatTransactionCount(transactionCount) {
  if (transactionCount === 1) {
    return '1 transaction'
  }

  return `${transactionCount} transactions`
}

function App() {
  const paymentState = usePaymentStore()
  const selectedTransactionButtonRef = useRef(null)
  const [cardholderName, setCardholderName] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [cvv, setCvv] = useState('')
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState('INR')
  const [cardType, setCardType] = useState('Unknown')
  const [touchedFields, setTouchedFields] = useState({})

  function markFieldTouched(fieldName) {
    setTouchedFields(function updateTouchedFields(currentTouchedFields) {
      return {
        ...currentTouchedFields,
        [fieldName]: true,
      }
    })
  }

  function handleFieldBlur(event) {
    const fieldName = inputIdToFieldName[event.target.id]

    if (fieldName) {
      markFieldTouched(fieldName)
    }
  }

  function handleNameChange(event) {
    setCardholderName(event.target.value)
    markFieldTouched('cardholderName')
  }

  function handleCardNumberChange(event) {
    const formattedCardNumber = formatCardNumber(event.target.value)
    const detectedCardType = detectCardType(formattedCardNumber)

    setCardNumber(formattedCardNumber)
    setCardType(detectedCardType)
    markFieldTouched('cardNumber')

    // Keep both the CVV length and its validation in sync with the card type.
    setCvv(function reformatCurrentCvv(currentCvv) {
      return formatCVV(currentCvv, detectedCardType)
    })
  }

  function handleExpiryChange(event) {
    setExpiryDate(formatExpiryDate(event.target.value))
    markFieldTouched('expiryDate')
  }

  function handleCvvChange(event) {
    setCvv(formatCVV(event.target.value, cardType))
    markFieldTouched('cvv')
  }

  function handleAmountChange(event) {
    setAmount(event.target.value)
    markFieldTouched('amount')
  }

  function handleCurrencyChange(event) {
    setCurrency(event.target.value)
    markFieldTouched('currency')
  }

  function clearSensitiveFormData() {
    setCardholderName('')
    setCardNumber('')
    setExpiryDate('')
    setCvv('')
    setCardType('Unknown')
    setTouchedFields({})
  }

  function handleCloseTransactionDetails() {
    paymentState.setSelectedTransaction(null)

    if (selectedTransactionButtonRef.current) {
      selectedTransactionButtonRef.current.focus()
    }
  }

  const validationResults = {
    cardholderName: validateName(cardholderName),
    cardNumber: validateCardNumber(cardNumber),
    expiryDate: validateExpiryDate(expiryDate),
    cvv: validateCVV(cvv, cardType),
    amount: validateAmount(amount),
    currency: validateCurrency(currency),
  }

  const visibleErrors = {
    cardholderName: getVisibleError('cardholderName', validationResults, touchedFields),
    cardNumber: getVisibleError('cardNumber', validationResults, touchedFields),
    expiryDate: getVisibleError('expiryDate', validationResults, touchedFields),
    cvv: getVisibleError('cvv', validationResults, touchedFields),
    amount: getVisibleError('amount', validationResults, touchedFields),
    currency: getVisibleError('currency', validationResults, touchedFields),
  }
  const isFormValid = areAllFieldsValid(validationResults)
  const formattedAmount = formatCurrencyAmount(amount, currency)

  const paymentFlow = usePayment({
    cardholderName,
    cardNumber,
    expiryDate,
    cvv,
    amount,
    currency,
    cardType,
    isFormValid,
    clearSensitiveData: clearSensitiveFormData,
  })

  function handleNewPayment() {
    paymentFlow.startNewPayment()
    clearSensitiveFormData()
    setAmount('')
    setCurrency('INR')
  }

  let pageContent

  if (paymentState.paymentStatus === PAYMENT_STATUS_IDLE) {
    pageContent = (
      <>
        <div className="page-heading">
          <div>
            <p className="eyebrow">PAYMENT PORTAL</p>
            <h1>Complete your payment</h1>
            <p className="page-description">A simple, secure way to take care of your purchase.</p>
          </div>
          <span className="demo-label">DEMO ENVIRONMENT</span>
        </div>

        <section className="checkout-grid" aria-label="Payment checkout">
          <PaymentForm
            cardholderName={cardholderName}
            cardNumber={cardNumber}
            expiryDate={expiryDate}
            cvv={cvv}
            amount={amount}
            currency={currency}
            cardType={cardType}
            formattedAmount={formattedAmount}
            errors={visibleErrors}
            isFormValid={isFormValid}
            isProcessing={paymentFlow.isProcessing}
            onNameChange={handleNameChange}
            onCardNumberChange={handleCardNumberChange}
            onExpiryChange={handleExpiryChange}
            onCvvChange={handleCvvChange}
            onAmountChange={handleAmountChange}
            onCurrencyChange={handleCurrencyChange}
            onFieldBlur={handleFieldBlur}
            onPay={paymentFlow.startPayment}
          />
          <aside className="preview-column" aria-label="Payment overview">
            <CardPreview
              cardholderName={cardholderName}
              cardNumber={cardNumber}
              expiry={expiryDate}
              cardType={cardType}
            />
            <div className="order-summary panel">
              <h2>Order summary</h2>
              <div className="summary-row">
                <span>Payment amount</span>
                <span>{formattedAmount}</span>
              </div>
              <div className="summary-row summary-total">
                <span>Total</span>
                <span>{formattedAmount}</span>
              </div>
              <p className="summary-caption">Demo purchase · No real charge</p>
            </div>
          </aside>
        </section>

        <section className="activity-section" aria-labelledby="activity-heading">
          <div className="section-heading">
            <div>
              <p className="eyebrow">YOUR ACCOUNT</p>
              <h2 id="activity-heading">Recent activity</h2>
            </div>
            <span className="activity-count">
              {formatTransactionCount(paymentState.transactionHistory.length)}
            </span>
          </div>
          <div className="activity-grid">
            <TransactionHistory
              transactions={paymentState.transactionHistory}
              selectedTransaction={paymentState.selectedTransaction}
              selectedTransactionButtonRef={selectedTransactionButtonRef}
              onSelectTransaction={paymentState.setSelectedTransaction}
            />
            <TransactionDetails
              transaction={paymentState.selectedTransaction}
              onClose={handleCloseTransactionDetails}
            />
          </div>
        </section>
      </>
    )
  } else {
    pageContent = (
      <StatusScreen
        status={paymentState.paymentStatus}
        transactionId={paymentState.transactionId}
        currentTransaction={paymentState.currentTransaction}
        errorMessage={paymentState.errorMessage}
        errorType={paymentState.errorType}
        attemptCount={paymentFlow.attemptCount}
        maxAttempts={paymentFlow.maxAttempts}
        canRetry={paymentFlow.canRetry}
        onRetry={paymentFlow.retryPayment}
        onNewPayment={handleNewPayment}
      />
    )
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#main-content" aria-label="Northstar Pay home">
          <span className="brand-mark" aria-hidden="true">N</span>
          <span>northstar<span className="brand-light">pay</span></span>
        </a>
        <div className="secure-label">
          <span className="lock-icon" aria-hidden="true" />
          <span>Secure checkout</span>
        </div>
      </header>

      <main className="page-content" id="main-content">
        {pageContent}

        <footer className="page-footer">
          <span>Northstar Pay demo</span>
          <span>Fictional payment information</span>
        </footer>
      </main>
    </div>
  )
}

export default App
