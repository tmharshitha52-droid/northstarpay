function getDigits(value) {
  const text = String(value)
  let digits = ''

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index]

    if (character >= '0' && character <= '9') {
      digits += character
    }
  }

  return digits
}

export function detectCardType(value) {
  const digits = getDigits(value)

  if (digits.length === 0) {
    return 'Unknown'
  }

  if (digits[0] === '4') {
    return 'Visa'
  }

  if (digits.length >= 2) {
    const firstTwoDigits = Number(digits.substring(0, 2))

    if (firstTwoDigits === 34 || firstTwoDigits === 37) {
      return 'Amex'
    }

    if (firstTwoDigits >= 51 && firstTwoDigits <= 55) {
      return 'Mastercard'
    }
  }

  if (digits.length >= 4) {
    const firstFourDigits = Number(digits.substring(0, 4))

    if (firstFourDigits >= 2221 && firstFourDigits <= 2720) {
      return 'Mastercard'
    }
  }

  return 'Unknown'
}

export function formatCardNumber(value) {
  const digits = getDigits(value)
  const cardType = detectCardType(digits)
  let maximumLength = 19

  if (cardType === 'Visa' || cardType === 'Mastercard') {
    maximumLength = 16
  } else if (cardType === 'Amex') {
    maximumLength = 15
  }

  let formattedNumber = ''
  const digitCount = Math.min(digits.length, maximumLength)

  for (let index = 0; index < digitCount; index += 1) {
    if (index > 0 && index % 4 === 0) {
      formattedNumber += ' '
    }

    formattedNumber += digits[index]
  }

  return formattedNumber
}

export function formatExpiryDate(value) {
  const digits = getDigits(value).substring(0, 4)

  if (digits.length <= 2) {
    return digits
  }

  return `${digits.substring(0, 2)}/${digits.substring(2)}`
}

export function formatCVV(value, cardType) {
  const digits = getDigits(value)
  let maximumLength = 3

  if (cardType === 'Amex') {
    maximumLength = 4
  }

  return digits.substring(0, maximumLength)
}

export function formatCurrencyAmount(value, currency) {
  let numericAmount = Number(value)

  if (!Number.isFinite(numericAmount)) {
    numericAmount = 0
  }

  let locale = 'en-IN'
  if (currency === 'USD') {
    locale = 'en-US'
  }

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(numericAmount)
}

export function formatTransactionStatus(status) {
  if (status === 'processing') {
    return 'Processing'
  } else if (status === 'success') {
    return 'Success'
  } else if (status === 'timeout') {
    return 'Timeout'
  }

  return 'Failed'
}

export function formatTimestamp(timestamp) {
  const date = new Date(timestamp)

  if (Number.isNaN(date.getTime())) {
    return timestamp
  }

  return date.toLocaleString()
}
