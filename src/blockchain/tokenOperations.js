const { sellAllTokens, getTokenPrice, getTokenData } = require('./pumpfun');
const logger = require('../utils/logger');

async function sellAllTokensHandler(tokenAddress) {
  try {
    const result = await sellAllTokens(tokenAddress);
    return result;
  } catch (error) {
    logger.error('Error in sellAllTokensHandler:', error);
    throw error;
  }
}

async function getTokenPriceHandler(tokenAddress) {
  try {
    const price = await getTokenPrice(tokenAddress);
    return price;
  } catch (error) {
    logger.error('Error in getTokenPriceHandler:', error);
    throw error;
  }
}

async function getTokenDataHandler(tokenAddress) {
  try {
    const data = await getTokenData(tokenAddress);
    return data;
  } catch (error) {
    logger.error('Error in getTokenDataHandler:', error);
    throw error;
  }
}

module.exports = {
  sellAllTokensHandler,
  getTokenPriceHandler,
  getTokenDataHandler
};