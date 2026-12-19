import { create } from 'zustand'
import { PAYMENT_STATUS_IDLE } from '../types/paymentTypes.js'
import { loadTransactionHistory, saveTransactionHistory } from '../utils/storage.js'

const initialPaymentState = {
  paymentStatus: PAYMENT_STATUS_IDLE,
  transactionId: '',
  attemptCount: 0,
  currentTransaction: null,
  transactionHistory: loadTransactionHistory(),
  errorMessage: '',
  errorType: '',
  selectedTransaction: null,
}

export const usePaymentStore = create(function createPaymentStore(set, get) {
  return {
    ...initialPaymentState,

    setPaymentStatus: function setPaymentStatus(paymentStatus) {
      set({ paymentStatus })
    },

    setTransactionId: function setTransactionId(transactionId) {
      set({ transactionId })
    },

    setAttemptCount: function setAttemptCount(attemptCount) {
      set({ attemptCount })
    },

    setCurrentTransaction: function setCurrentTransaction(currentTransaction) {
      let transactionSnapshot = null

      if (currentTransaction) {
        // Keep a stable, non-sensitive amount and currency snapshot for retries.
        transactionSnapshot = { ...currentTransaction }
      }

      set({ currentTransaction: transactionSnapshot })
    },

    addOrUpdateTransaction: function addOrUpdateTransaction(transaction) {
      const transactionRecord = {
        id: transaction.id,
        amount: Number(transaction.amount),
        currency: transaction.currency,
        status: transaction.status,
        attemptCount: transaction.attemptCount,
        timestamp: transaction.timestamp,
        updatedAt: transaction.updatedAt,
        message: transaction.message,
      }
      const currentHistory = get().transactionHistory
      let matchingTransactionIndex = -1

      // Locate the original record so retries keep a single transaction row.
      for (let index = 0; index < currentHistory.length; index += 1) {
        if (currentHistory[index].id === transactionRecord.id) {
          matchingTransactionIndex = index
          break
        }
      }

      const updatedHistory = [transactionRecord]

      // Move the updated record to the front to keep newest activity first.
      for (let index = 0; index < currentHistory.length; index += 1) {
        const isOriginalRecord = index === matchingTransactionIndex
        const hasMatchingId = currentHistory[index].id === transactionRecord.id

        if (!isOriginalRecord && !hasMatchingId) {
          updatedHistory.push(currentHistory[index])
        }
      }

      set({ transactionHistory: updatedHistory })
      saveTransactionHistory(updatedHistory)
    },

    setErrorMessage: function setErrorMessage(errorMessage) {
      set({ errorMessage })
    },

    setErrorType: function setErrorType(errorType) {
      set({ errorType })
    },

    setSelectedTransaction: function setSelectedTransaction(selectedTransaction) {
      set({ selectedTransaction })
    },

    resetPayment: function resetPayment() {
      set({
        paymentStatus: PAYMENT_STATUS_IDLE,
        transactionId: '',
        attemptCount: 0,
        currentTransaction: null,
        errorMessage: '',
        errorType: '',
        selectedTransaction: null,
      })
    },
  }
})
