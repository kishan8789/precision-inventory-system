import Decimal from 'decimal.js'

// Internal storage units:
// weight -> grams (g)
// volume -> milliliters (mL)
// count -> unit

export const unitToBase = {
  g: new Decimal(1),
  kg: new Decimal(1000),
  mL: new Decimal(1),
  L: new Decimal(1000),
  unit: new Decimal(1)
}

export function toBase(unit: keyof typeof unitToBase, amount: Decimal.Value) {
  return new Decimal(amount).mul(unitToBase[unit])
}

export function fromBase(unit: keyof typeof unitToBase, baseAmount: Decimal.Value) {
  return new Decimal(baseAmount).div(unitToBase[unit])
}

export function formatINR(amount: Decimal.Value) {
  const d = new Decimal(amount)
  return '₹' + d.toFixed(2)
}
