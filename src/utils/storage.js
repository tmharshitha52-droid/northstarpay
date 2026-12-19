import {
  PAYMENT_STATUS_FAILED,
  PAYMENT_STATUS_PROCESSING,
  PAYMENT_STATUS_SUCCESS,
  PAYMENT_STATUS_TIMEOUT,
} from '../types/paymentTypes.js'

const TRANSACTION_HISTORY_KEY = 'northstar-pay-transaction-history'
const ALLOWED_TRANSACTION_STATUSES = [
  PAYMENT_STATUS_PROCESSING,
  PAYMENT_STATUS_SUCCESS,
  PAYMENT_STATUS_FAILED,
  PAYMENT_STATUS_TIMEOUT,
]

function getBrowserStorage() {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    return window.localStorage
  } catch {
    return null
  }
}

function createSafeTransaction(transaction) {
  if (!transaction || typeof transaction !== 'object') {
    return null
  }

  if (typeof transaction.id !== 'string' || transaction.id.length === 0) {
    return null
  }

  if (typeof transaction.currency !== 'string') {
    return null
  }

  if (transaction.currency !== 'INR' && transaction.currency !== 'USD') {
    return null
  }

  const amount = Number(transaction.amount)

  if (!Number.isFinite(amount) || amount <= 0) {
    return null
  }

  if (
    !Number.isInteger(transaction.attemptCount) ||
    transaction.attemptCount < 1 ||
    transaction.attemptCount > 3
  ) {
    return null
  }

  if (typeof transaction.timestamp !== 'string' || transaction.timestamp.length === 0) {
    return null
  }

  if (typeof transaction.updatedAt !== 'string' || transaction.updatedAt.length === 0) {
    return null
  }

  if (!Number.isFinite(new Date(transaction.timestamp).getTime())) {
    return null
  }

  if (!Number.isFinite(new Date(transaction.updatedAt).getTime())) {
    return null
  }

  let isAllowedStatus = false
  for (let index = 0; index < ALLOWED_TRANSACTION_STATUSES.length; index += 1) {
    if (transaction.status === ALLOWED_TRANSACTION_STATUSES[index]) {
      isAllowedStatus = true
    }
  }

  if (!isAllowedStatus) {
    return null
  }

  let message = ''
  if (typeof transaction.message === 'string') {
    message = transaction.message
  }

  return {
    id: transaction.id,
    amount,
    currency: transaction.currency,
    status: transaction.status,
    attemptCount: transaction.attemptCount,
    timestamp: transaction.timestamp,
    updatedAt: transaction.updatedAt,
    message,
  }
}

function sortNewestFirst(transactionHistory) {
  // Insertion sort keeps the order by most recently updated without a reducer.
  for (let index = 1; index < transactionHistory.length; index += 1) {
    const transaction = transactionHistory[index]
    let insertIndex = index - 1

    while (
      insertIndex >= 0 &&
      transactionHistory[insertIndex].updatedAt < transaction.updatedAt
    ) {
      transactionHistory[insertIndex + 1] = transactionHistory[insertIndex]
      insertIndex -= 1
    }

    transactionHistory[insertIndex + 1] = transaction
  }
}

export function saveTransactionHistory(transactionHistory) {
  const storage = getBrowserStorage()

  if (!storage || !Array.isArray(transactionHistory)) {
    return false
  }

  const safeHistory = []

  for (let index = 0; index < transactionHistory.length; index += 1) {
    const safeTransaction = createSafeTransaction(transactionHistory[index])

    if (safeTransaction) {
      safeHistory.push(safeTransaction)
    }
  }

  try {
    storage.setItem(TRANSACTION_HISTORY_KEY, JSON.stringify(safeHistory))
    return true
  } catch {
    return false
  }
}

export function loadTransactionHistory() {
  const storage = getBrowserStorage()

  if (!storage) {
    return []
  }

  let storedValue

  try {
    storedValue = storage.getItem(TRANSACTION_HISTORY_KEY)
  } catch {
    return []
  }

  if (!storedValue) {
    return []
  }

  let parsedHistory

  try {
    parsedHistory = JSON.parse(storedValue)
  } catch {
    return []
  }

  if (!Array.isArray(parsedHistory)) {
    return []
  }

  const transactionHistory = []
  let foundInterruptedPayment = false

  for (let index = 0; index < parsedHistory.length; index += 1) {
    const safeTransaction = createSafeTransaction(parsedHistory[index])

    if (!safeTransaction) {
      continue
    }

    if (safeTransaction.status === PAYMENT_STATUS_PROCESSING) {
      safeTransaction.status = PAYMENT_STATUS_FAILED
      safeTransaction.updatedAt = new Date().toISOString()
      safeTransaction.message = 'Payment was interrupted by a page refresh. Start a new payment if needed.'
      foundInterruptedPayment = true
    }

    transactionHistory.push(safeTransaction)
  }

  sortNewestFirst(transactionHistory)

  if (foundInterruptedPayment) {
    saveTransactionHistory(transactionHistory)
  }

  return transactionHistory
}
