const MARKET_PRICES = {
  BTCUSD: 100150.4,
  EURUSD: 1.035,
  ETHUSD: 3310,
}

const VALID_PAIRS = Object.keys(MARKET_PRICES)

function getMarketPrice(pair) {
  return MARKET_PRICES[pair] ?? null
}

function isValidPair(pair) {
  return VALID_PAIRS.includes(pair)
}

module.exports = {
  MARKET_PRICES,
  VALID_PAIRS,
  getMarketPrice,
  isValidPair,
}
