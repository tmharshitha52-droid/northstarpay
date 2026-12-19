import { useEffect, useRef } from 'react'
import { mockGateway } from '../services/mockGateway.js'
import { usePaymentStore } from '../store/paymentStore.js'
import {
  PAYMENT_STATUS_FAILED,
  PAYMENT_STATUS_IDLE,
  PAYMENT_STATUS_PROCESSING,
  PAYMENT_STATUS_SUCCESS,
  PAYMENT_STATUS_TIMEOUT,
} from '../types/paymentTypes.js'

const PAYMENT_DEADLINE_MILLISECONDS = 6000
const MAX_PAYMENT_ATTEMPTS = 3

function usePayment({
  cardholderName,
  cardNumber,
  expiryDate,
  cvv,
  amount,
  currency,
  cardType,
  isFormValid,
  clearSensitiveData,
}) {
  const paymentState = usePaymentStore()
  const requestIdRef = useRef(0)
  const controllerRef = useRef(null)
  const timeoutRef = useRef(null)
  const deadlineRequestIdRef = useRef(null)
  const isSubmittingRef = useRef(false)
  const isMountedRef = useRef(false)
  const paymentPayloadRef = useRef(null)
  const transactionSnapshotRef = useRef(null)

  function isCurrentRequest(requestId) {
    if (!isMountedRef.current) {
      return false
    }

    return requestIdRef.current === requestId
  }

  function clearPendingTimer() {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }

  function cancelPendingOperation() {
    clearPendingTimer()

    if (controllerRef.current) {
      const activeController = controllerRef.current
      controllerRef.current = null
      activeController.abort()
    }
  }

  function clearSensitivePayload() {
    paymentPayloadRef.current = null
    clearSensitiveData()
  }

  useEffect(function managePaymentCleanup() {
    isMountedRef.current = true

    return function cancelPaymentOnUnmount() {
      const hadPendingPayment = isSubmittingRef.current
      const hadActivePayment =
        hadPendingPayment || paymentPayloadRef.current !== null
      isMountedRef.current = false
      requestIdRef.current += 1
      deadlineRequestIdRef.current = null
      isSubmittingRef.current = false

      if (hadPendingPayment) {
        updateTransactionStatus(
          PAYMENT_STATUS_FAILED,
          'Payment was interrupted before it could finish.',
        )
      }

      paymentPayloadRef.current = null
      transactionSnapshotRef.current = null
      cancelPendingOperation()

      if (hadActivePayment) {
        paymentState.resetPayment()
      }
    }
  }, [])

  function updatePaymentResult(status, transaction, transactionId, message, errorType) {
    paymentState.setPaymentStatus(status)
    paymentState.setCurrentTransaction(transaction)
    paymentState.setTransactionId(transactionId)
    paymentState.setErrorMessage(message)
    paymentState.setErrorType(errorType)
  }

  function updateTransactionStatus(status, message) {
    let updatedTransaction = transactionSnapshotRef.current

    if (updatedTransaction) {
      updatedTransaction = {
        ...updatedTransaction,
        status,
        updatedAt: new Date().toISOString(),
        message,
      }
      transactionSnapshotRef.current = updatedTransaction
      paymentState.addOrUpdateTransaction(updatedTransaction)
    }

    return updatedTransaction
  }

  function handleDeadline(requestId, controller) {
    if (!isCurrentRequest(requestId)) {
      return
    }

    deadlineRequestIdRef.current = requestId
    controller.abort()
  }

  async function executePayment(paymentPayload, submittedTransaction, attemptNumber) {
    if (isSubmittingRef.current || !isMountedRef.current) {
      return
    }

    isSubmittingRef.current = true
    requestIdRef.current += 1
    const requestId = requestIdRef.current
    let controller = null

    const processingTransaction = {
      ...submittedTransaction,
      status: PAYMENT_STATUS_PROCESSING,
      attemptCount: attemptNumber,
      updatedAt: new Date().toISOString(),
      message: '',
    }
    transactionSnapshotRef.current = processingTransaction

    paymentState.setCurrentTransaction(processingTransaction)
    paymentState.addOrUpdateTransaction(processingTransaction)
    paymentState.setPaymentStatus(PAYMENT_STATUS_PROCESSING)
    paymentState.setErrorMessage('')
    paymentState.setErrorType('')

    try {
      // Every attempt gets its own controller so an old deadline cannot cancel a retry.
      controller = new AbortController()
      controllerRef.current = controller

      timeoutRef.current = setTimeout(function cancelPaymentAtDeadline() {
        handleDeadline(requestId, controller)
      }, PAYMENT_DEADLINE_MILLISECONDS)

      const gatewayResponse = await mockGateway(paymentPayload, controller.signal)

      if (!isCurrentRequest(requestId)) {
        return
      }

      if (gatewayResponse.status === PAYMENT_STATUS_SUCCESS) {
        const successMessage = gatewayResponse.message
        const successfulTransaction = updateTransactionStatus(
          PAYMENT_STATUS_SUCCESS,
          successMessage,
        )

        updatePaymentResult(
          PAYMENT_STATUS_SUCCESS,
          successfulTransaction,
          gatewayResponse.transactionId,
          successMessage,
          '',
        )
        clearSensitivePayload()
      } else if (gatewayResponse.status === PAYMENT_STATUS_FAILED) {
        let failureMessage = gatewayResponse.message
        let errorType = 'payment_declined'

        if (attemptNumber >= MAX_PAYMENT_ATTEMPTS) {
          failureMessage = `We could not complete this payment after ${MAX_PAYMENT_ATTEMPTS} attempts. Start a new payment to try again.`
          errorType = 'attempts_exhausted'
        }

        const failedTransaction = updateTransactionStatus(
          PAYMENT_STATUS_FAILED,
          failureMessage,
        )

        updatePaymentResult(
          PAYMENT_STATUS_FAILED,
          failedTransaction,
          gatewayResponse.transactionId,
          failureMessage,
          errorType,
        )

        if (attemptNumber >= MAX_PAYMENT_ATTEMPTS) {
          clearSensitivePayload()
        }
      } else {
        throw new Error('The payment service returned an unexpected response.')
      }
    } catch (paymentError) {
      if (!isCurrentRequest(requestId)) {
        return
      }

      if (paymentError && paymentError.name === 'AbortError') {
        if (deadlineRequestIdRef.current === requestId) {
          let timeoutMessage = 'This payment took too long. You can retry this payment.'
          let errorType = 'timeout'

          if (attemptNumber >= MAX_PAYMENT_ATTEMPTS) {
            timeoutMessage = `We could not complete this payment after ${MAX_PAYMENT_ATTEMPTS} attempts. Start a new payment to try again.`
            errorType = 'attempts_exhausted'
          }

          const timedOutTransaction = updateTransactionStatus(
            PAYMENT_STATUS_TIMEOUT,
            timeoutMessage,
          )

          updatePaymentResult(
            PAYMENT_STATUS_TIMEOUT,
            timedOutTransaction,
            paymentPayload.transactionId,
            timeoutMessage,
            errorType,
          )

          if (attemptNumber >= MAX_PAYMENT_ATTEMPTS) {
            clearSensitivePayload()
          }
        }

        return
      }

      let serviceErrorMessage = 'We could not reach the payment service. You can retry this payment.'
      let errorType = 'service_error'

      if (attemptNumber >= MAX_PAYMENT_ATTEMPTS) {
        serviceErrorMessage = `We could not complete this payment after ${MAX_PAYMENT_ATTEMPTS} attempts. Start a new payment to try again.`
        errorType = 'attempts_exhausted'
      }

      const failedTransaction = updateTransactionStatus(
        PAYMENT_STATUS_FAILED,
        serviceErrorMessage,
      )

      updatePaymentResult(
        PAYMENT_STATUS_FAILED,
        failedTransaction,
        paymentPayload.transactionId,
        serviceErrorMessage,
        errorType,
      )

      if (attemptNumber >= MAX_PAYMENT_ATTEMPTS) {
        clearSensitivePayload()
      }
    } finally {
      if (requestId === requestIdRef.current) {
        clearPendingTimer()

        if (controllerRef.current === controller) {
          controllerRef.current = null
        }

        if (deadlineRequestIdRef.current === requestId) {
          deadlineRequestIdRef.current = null
        }

        isSubmittingRef.current = false
      }
    }
  }

  async function startPayment() {
    if (isSubmittingRef.current || paymentState.paymentStatus !== PAYMENT_STATUS_IDLE) {
      return
    }

    if (!isFormValid) {
      return
    }

    const transactionId = globalThis.crypto.randomUUID()
    const timestamp = new Date().toISOString()
    const submittedTransaction = {
      id: transactionId,
      amount: Number(amount),
      currency,
      cardType,
      timestamp,
      updatedAt: timestamp,
      status: PAYMENT_STATUS_PROCESSING,
      attemptCount: 1,
      message: '',
    }
    const paymentPayload = {
      transactionId,
      cardholderName,
      cardNumber,
      expiryDate,
      cvv,
      amount: submittedTransaction.amount,
      currency: submittedTransaction.currency,
    }

    paymentPayloadRef.current = paymentPayload
    transactionSnapshotRef.current = submittedTransaction
    paymentState.setTransactionId(transactionId)
    paymentState.setAttemptCount(1)
    paymentState.setCurrentTransaction(submittedTransaction)
    paymentState.setErrorMessage('')
    paymentState.setErrorType('')

    await executePayment(paymentPayload, submittedTransaction, 1)
  }

  async function retryPayment() {
    if (isSubmittingRef.current) {
      return
    }

    const canRetryStatus =
      paymentState.paymentStatus === PAYMENT_STATUS_FAILED ||
      paymentState.paymentStatus === PAYMENT_STATUS_TIMEOUT

    if (!canRetryStatus || paymentState.attemptCount >= MAX_PAYMENT_ATTEMPTS) {
      return
    }

    if (!paymentPayloadRef.current || !transactionSnapshotRef.current) {
      return
    }

    const nextAttemptNumber = paymentState.attemptCount + 1
    paymentState.setAttemptCount(nextAttemptNumber)

    await executePayment(
      paymentPayloadRef.current,
      transactionSnapshotRef.current,
      nextAttemptNumber,
    )
  }

  function startNewPayment() {
    if (paymentState.paymentStatus === PAYMENT_STATUS_PROCESSING) {
      updateTransactionStatus(
        PAYMENT_STATUS_FAILED,
        'Payment was interrupted before it could finish.',
      )
    }

    requestIdRef.current += 1
    deadlineRequestIdRef.current = null
    isSubmittingRef.current = false
    paymentPayloadRef.current = null
    transactionSnapshotRef.current = null
    cancelPendingOperation()
    paymentState.resetPayment()
  }

  const canRetryStatus =
    paymentState.paymentStatus === PAYMENT_STATUS_FAILED ||
    paymentState.paymentStatus === PAYMENT_STATUS_TIMEOUT
  const canRetry =
    canRetryStatus &&
    paymentState.attemptCount < MAX_PAYMENT_ATTEMPTS

  return {
    attemptCount: paymentState.attemptCount,
    canRetry,
    isProcessing: paymentState.paymentStatus === PAYMENT_STATUS_PROCESSING,
    maxAttempts: MAX_PAYMENT_ATTEMPTS,
    retryPayment,
    startNewPayment,
    startPayment,
  }
}

export default usePayment
