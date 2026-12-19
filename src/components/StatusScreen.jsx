import { useEffect, useRef } from 'react'
import {
  PAYMENT_STATUS_FAILED,
  PAYMENT_STATUS_IDLE,
  PAYMENT_STATUS_PROCESSING,
  PAYMENT_STATUS_SUCCESS,
  PAYMENT_STATUS_TIMEOUT,
} from '../types/paymentTypes.js'

const statusContent = {
  [PAYMENT_STATUS_PROCESSING]: {
    title: 'Payment processing',
    message: 'Please wait while we complete this demo transaction.',
    symbol: '…',
  },
  [PAYMENT_STATUS_SUCCESS]: {
    title: 'Payment successful',
    message: 'Your demo payment has been completed successfully.',
    symbol: '✓',
  },
  [PAYMENT_STATUS_FAILED]: {
    title: 'Payment failed',
    message: 'We could not complete this payment.',
    symbol: '!',
  },
  [PAYMENT_STATUS_TIMEOUT]: {
    title: 'Payment timed out',
    message: 'The request took too long to finish.',
    symbol: '⌛',
  },
}

function formatErrorType(errorType) {
  if (errorType === 'payment_declined') {
    return 'Payment declined'
  } else if (errorType === 'service_error') {
    return 'Connection issue'
  } else if (errorType === 'attempts_exhausted') {
    return 'Maximum attempts reached'
  } else if (errorType === 'timeout') {
    return 'Payment timed out'
  }

  return 'Payment issue'
}

function StatusScreen({
  status,
  transactionId,
  currentTransaction,
  errorMessage,
  errorType,
  attemptCount,
  maxAttempts,
  canRetry,
  onRetry,
  onNewPayment,
}) {
  const headingRef = useRef(null)

  useEffect(function focusStatusHeading() {
    if (status !== PAYMENT_STATUS_IDLE && headingRef.current) {
      headingRef.current.focus()
    }
  }, [status])

  const content = statusContent[status]

  if (!content) {
    return null
  }

  const screenClassName = `status-screen status-${status}`
  let message = content.message
  let submittedAmount = ''

  if (errorMessage) {
    message = errorMessage
  }

  if (currentTransaction) {
    submittedAmount = `${currentTransaction.currency} ${currentTransaction.amount}`
  }

  return (
    <section className={screenClassName} aria-live="polite" aria-labelledby="status-heading">
      <span className="status-symbol" aria-hidden="true">{content.symbol}</span>
      <div className="status-content">
        <p className="eyebrow">TRANSACTION STATUS</p>
        <h1 id="status-heading" ref={headingRef} tabIndex="-1">{content.title}</h1>
        <p>{message}</p>
        <p className="status-attempt">Attempt {attemptCount} of {maxAttempts}</p>
        {errorType && <p className="status-error-type">Reason: {formatErrorType(errorType)}</p>}
        {transactionId && <p className="status-reference">Reference: {transactionId}</p>}
        {submittedAmount && <p className="status-reference">Submitted amount: {submittedAmount}</p>}
        <button
          className="secondary-button retry-payment-button"
          type="button"
          disabled={!canRetry}
          onClick={onRetry}
        >
          Retry payment
        </button>
        <button className="secondary-button new-payment-button" type="button" onClick={onNewPayment}>
          New payment
        </button>
      </div>
    </section>
  )
}

export default StatusScreen
