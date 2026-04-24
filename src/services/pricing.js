const config = require('../utils/config');

async function getPricingInfo() {
  return {
    basic: config.pricing.basicTokenCost,
    liquidity: config.pricing.liquidityBoostCost,
    premium: config.pricing.premiumLaunchCost
  };
}

module.exports = { getPricingInfo };