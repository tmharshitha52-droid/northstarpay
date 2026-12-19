import {
  formatCurrencyAmount,
  formatTimestamp,
  formatTransactionStatus,
} from '../utils/formatting.js'

function TransactionDetails({ transaction, onClose }) {
  if (!transaction) {
    return (
      <section className="panel details-panel" aria-labelledby="details-heading">
        <h3 id="details-heading">Transaction details</h3>
        <p className="details-empty">Select a transaction to see its details.</p>
      </section>
    )
  }

  return (
    <section className="panel details-panel" aria-labelledby="details-heading">
      <div className="panel-heading">
        <div>
          <h3 id="details-heading">Transaction details</h3>
          <p>Information for this demo payment.</p>
        </div>
        <button
          className="details-close-button"
          type="button"
          aria-label="Close transaction details"
          onClick={onClose}
        >
          ×
        </button>
      </div>
      <dl className="details-list">
        <div><dt>Transaction ID</dt><dd>{transaction.id}</dd></div>
        <div>
          <dt>Amount</dt>
          <dd>{formatCurrencyAmount(transaction.amount, transaction.currency)}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>
            <span className={`transaction-status transaction-status-${transaction.status}`}>
              {formatTransactionStatus(transaction.status)}
            </span>
          </dd>
        </div>
        <div><dt>Attempts</dt><dd>{transaction.attemptCount}</dd></div>
        <div><dt>Created</dt><dd>{formatTimestamp(transaction.timestamp)}</dd></div>
        <div><dt>Last updated</dt><dd>{formatTimestamp(transaction.updatedAt)}</dd></div>
        <div className="details-message-row"><dt>Message</dt><dd>{transaction.message}</dd></div>
      </dl>
    </section>
  )
}

export default TransactionDetails
