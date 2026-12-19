import {
  formatCurrencyAmount,
  formatTimestamp,
  formatTransactionStatus,
} from '../utils/formatting.js'

function TransactionRow({
  transaction,
  selectedTransaction,
  selectedTransactionButtonRef,
  onSelectTransaction,
}) {
  function handleSelectTransaction(event) {
    if (selectedTransactionButtonRef) {
      selectedTransactionButtonRef.current = event.currentTarget
    }

    if (onSelectTransaction) {
      onSelectTransaction(transaction)
    }
  }

  let isSelected = false
  if (selectedTransaction && selectedTransaction.id === transaction.id) {
    isSelected = true
  }

  return (
    <tr>
      <td>
        <button
          className="transaction-select-button"
          type="button"
          aria-pressed={isSelected}
          onClick={handleSelectTransaction}
        >
          <span className="transaction-id">{transaction.id}</span>
        </button>
      </td>
      <td className="amount-cell">
        {formatCurrencyAmount(transaction.amount, transaction.currency)}
      </td>
      <td>
        <span className={`transaction-status transaction-status-${transaction.status}`}>
          {formatTransactionStatus(transaction.status)}
        </span>
      </td>
      <td className="date-cell">{formatTimestamp(transaction.timestamp)}</td>
      <td className="attempt-cell">{transaction.attemptCount}</td>
    </tr>
  )
}

function TransactionHistory({
  transactions = [],
  selectedTransaction,
  selectedTransactionButtonRef,
  onSelectTransaction,
}) {
  if (transactions.length === 0) {
    return (
      <section className="panel history-panel" aria-labelledby="history-heading">
        <div className="panel-heading">
          <div>
            <h3 id="history-heading">Transactions</h3>
            <p>Your recent payment activity will appear here.</p>
          </div>
        </div>
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">↗</span>
          <p>No transactions yet</p>
          <span>Completed payments will show up here.</span>
        </div>
      </section>
    )
  }

  let recordCountLabel = `${transactions.length} records`
  if (transactions.length === 1) {
    recordCountLabel = '1 record'
  }

  return (
    <section className="panel history-panel" aria-labelledby="history-heading">
      <div className="panel-heading">
        <div>
          <h3 id="history-heading">Transactions</h3>
          <p>Your latest demo payment activity.</p>
        </div>
        <span className="activity-count">{recordCountLabel}</span>
      </div>
      <div className="table-scroll">
        <table className="transaction-table">
          <thead>
            <tr>
              <th scope="col">Transaction</th>
              <th scope="col">Amount</th>
              <th scope="col">Status</th>
              <th scope="col">Date</th>
              <th scope="col">Attempts</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map(function renderTransaction(transaction) {
              return (
                <TransactionRow
                  key={transaction.id}
                  transaction={transaction}
                  selectedTransaction={selectedTransaction}
                  selectedTransactionButtonRef={selectedTransactionButtonRef}
                  onSelectTransaction={onSelectTransaction}
                />
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default TransactionHistory
