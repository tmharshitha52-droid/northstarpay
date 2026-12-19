import {
  PAYMENT_STATUS_FAILED,
  PAYMENT_STATUS_SUCCESS,
} from '../types/paymentTypes.js'

let nextTransactionNumber = 1

function createTransactionId() {
  const transactionId = `MOCK-${Date.now().toString(36).toUpperCase()}-${nextTransactionNumber}`
  nextTransactionNumber += 1
  return transactionId
}

function createAbortError() {
  const abortError = new Error('The payment request was cancelled.')
  abortError.name = 'AbortError'
  return abortError
}

export function mockGateway(paymentPayload, signal) {
  return new Promise(function runMockPayment(resolve, reject) {
    let gatewayTimer = null
    let isSettled = false

    function finishRequest(settlePromise, result) {
      if (isSettled) {
        return
      }

      isSettled = true

      if (gatewayTimer !== null) {
        clearTimeout(gatewayTimer)
        gatewayTimer = null
      }

      if (signal) {
        signal.removeEventListener('abort', handleAbort)
      }

      settlePromise(result)
    }

    function handleAbort() {
      finishRequest(reject, createAbortError())
    }

    if (signal && signal.aborted) {
      handleAbort()
      return
    }

    if (signal) {
      signal.addEventListener('abort', handleAbort, { once: true })
    }

    try {
      const randomOutcome = Math.random()
      let transactionId = createTransactionId()

      if (paymentPayload && paymentPayload.transactionId) {
        transactionId = paymentPayload.transactionId
      }
      let delayMilliseconds = 2000
      let status = PAYMENT_STATUS_SUCCESS
      let message = 'Payment completed successfully.'

      if (randomOutcome < 0.6) {
        status = PAYMENT_STATUS_SUCCESS
        message = 'Payment completed successfully.'
      } else if (randomOutcome < 0.85) {
        status = PAYMENT_STATUS_FAILED
        message = 'The payment could not be authorized. Please check your card details.'
      } else {
        // The UI may cancel this slow response with its own AbortController timeout.
        delayMilliseconds = 8000
        status = PAYMENT_STATUS_SUCCESS
        message = 'Payment completed after a longer processing time.'
      }

      gatewayTimer = setTimeout(function completeMockPayment() {
        const response = {
          transactionId,
          status,
          message,
        }

        finishRequest(resolve, response)
      }, delayMilliseconds)
    } catch (serviceError) {
      finishRequest(reject, serviceError)
    }
  })
}
