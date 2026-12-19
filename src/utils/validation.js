import { detectCardType } from './formatting.js'

function collectCardDigits(cardNumber) {
  const text = String(cardNumber)
  let digits = ''

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index]

    if (character >= '0' && character <= '9') {
      digits += character
    } else if (character !== ' ') {
      return ''
    }
  }

  return digits
}

function passesLuhnChecksum(cardNumber) {
  let sum = 0
  let shouldDoubleDigit = false

  for (let index = cardNumber.length - 1; index >= 0; index -= 1) {
    let digit = Number(cardNumber[index])

    if (shouldDoubleDigit) {
      digit *= 2

      if (digit > 9) {
        digit -= 9
      }
    }

    sum += digit
    shouldDoubleDigit = !shouldDoubleDigit
  }

  return sum % 10 === 0
}

function isAllDigits(value) {
  if (value.length === 0) {
    return false
  }

  for (let index = 0; index < value.length; index += 1) {
    if (value[index] < '0' || value[index] > '9') {
      return false
    }
  }

  return true
}

export function validateName(name) {
  if (String(name).trim().length === 0) {
    return 'Enter the name shown on your card.'
  }

  return ''
}

export function validateCardNumber(cardNumber) {
  const digits = collectCardDigits(cardNumber)

  if (digits.length === 0) {
    return 'Enter a valid card number using digits only.'
  }

  const cardType = detectCardType(digits)
  let requiredLength = 0

  if (cardType === 'Visa' || cardType === 'Mastercard') {
    requiredLength = 16
  } else if (cardType === 'Amex') {
    requiredLength = 15
  } else {
    return 'Enter a supported Visa, Mastercard, or Amex number.'
  }

  if (digits.length !== requiredLength) {
    return `Enter all ${requiredLength} digits of your ${cardType} card.`
  }

  if (!passesLuhnChecksum(digits)) {
    return 'Check the card number and try again.'
  }

  return ''
}

export function validateExpiryDate(expiryDate, currentDate = new Date()) {
  const expiry = String(expiryDate)

  if (expiry.length !== 5 || expiry[2] !== '/') {
    return 'Enter the expiry date as MM/YY.'
  }

  const monthText = expiry.substring(0, 2)
  const yearText = expiry.substring(3, 5)

  if (!isAllDigits(monthText) || !isAllDigits(yearText)) {
    return 'Enter the expiry date as MM/YY.'
  }

  const month = Number(monthText)

  if (month < 1 || month > 12) {
    return 'Enter a month between 01 and 12.'
  }

  const year = 2000 + Number(yearText)
  const currentYear = currentDate.getFullYear()
  const currentMonth = currentDate.getMonth() + 1

  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return 'This card has expired. Enter a current or future date.'
  }

  return ''
}

export function validateCVV(cvv, cardType) {
  const value = String(cvv)
  let requiredLength = 3

  if (cardType === 'Amex') {
    requiredLength = 4
  }

  if (!isAllDigits(value) || value.length !== requiredLength) {
    return `Enter the ${requiredLength}-digit security code.`
  }

  return ''
}

export function validateAmount(amount) {
  const value = String(amount)

  if (value.length === 0) {
    return 'Enter an amount greater than zero.'
  }

  const numericAmount = Number(value)

  if (!Number.isFinite(numericAmount)) {
    return 'Enter a valid amount.'
  }

  if (numericAmount <= 0) {
    return 'Amount must be greater than zero.'
  }

  let decimalPointFound = false
  let decimalPlaces = 0
  let digitFound = false

  for (let index = 0; index < value.length; index += 1) {
    const character = value[index]

    if (character >= '0' && character <= '9') {
      digitFound = true

      if (decimalPointFound) {
        decimalPlaces += 1
      }
    } else if (character === '.' && !decimalPointFound) {
      decimalPointFound = true
    } else {
      return 'Use numbers with up to two decimal places.'
    }
  }

  if (!digitFound) {
    return 'Enter a valid amount.'
  }

  if (decimalPlaces > 2) {
    return 'Amount can have no more than two decimal places.'
  }

  return ''
}

export function validateCurrency(currency) {
  if (currency !== 'INR' && currency !== 'USD') {
    return 'Choose INR or USD.'
  }

  return ''
}
