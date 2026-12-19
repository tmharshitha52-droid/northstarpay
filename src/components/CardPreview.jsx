function CardPreview({ cardholderName, cardNumber, expiry, cardType }) {
  let previewName = cardholderName
  let previewNumber = cardNumber
  let previewExpiry = expiry

  if (previewName.length === 0) {
    previewName = 'YOUR NAME'
  }

  if (previewNumber.length === 0) {
    previewNumber = '••••  ••••  ••••  ••••'
  }

  if (previewExpiry.length === 0) {
    previewExpiry = 'MM/YY'
  }

  return (
    <section className="card-preview" aria-label="Payment card preview">
      <div className="card-preview-top">
        <span className="chip-icon" aria-hidden="true"><span /></span>
        <span className="contactless-icon" aria-hidden="true">)))</span>
      </div>
      <p className="preview-number">{previewNumber}</p>
      <div className="preview-bottom">
        <div>
          <span className="preview-label">CARDHOLDER</span>
          <p>{previewName}</p>
        </div>
        <div>
          <span className="preview-label">EXPIRES</span>
          <p>{previewExpiry}</p>
        </div>
        <span className="card-type-badge">{cardType}</span>
      </div>
      <span className="preview-sample-label">SAMPLE CARD</span>
    </section>
  )
}

export default CardPreview
