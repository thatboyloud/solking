const { getTokenPriceHandler, getTokenDataHandler } = require('../blockchain/tokenOperations');
const logger = require('../utils/logger');
const config = require('../utils/config');
const cron = require('node-cron');

// Store profit data for each token
const profitData = new Map();

// Start profit tracking service
function startProfitTracking(bot) {
    // Update profit data every 30 seconds
    cron.schedule('*/30 * * * * *', async () => {
        try {
            for (const [tokenAddress, data] of profitData.entries()) {
                await updateProfitData(tokenAddress, data);
                
                // Notify users if significant profit change
                if (data.profitChange > 0.1) { // 10% change
                    await notifyProfitChange(bot, tokenAddress, data);
                }
            }
        } catch (error) {
            logger.error('Error in profit tracking:', error);
        }
    });
    
    logger.info('Profit tracking service started');
}

async function getProfitInfo(tokenAddress) {
    if (!profitData.has(tokenAddress)) {
        // Initialize profit data if not exists
        await initializeProfitData(tokenAddress);
    }
    
    // Update with latest data
    await updateProfitData(tokenAddress, profitData.get(tokenAddress));
    
    return profitData.get(tokenAddress);
}

async function initializeProfitData(tokenAddress) {
    try {
        // Get token data from Pump.fun
        const tokenData = await getTokenDataHandler(tokenAddress);
        
        // Get initial investment (this would be stored from token creation)
        const initialInvestment = tokenData.launchType === 'basic' ? config.pricing.basicTokenCost :
                                 tokenData.launchType === 'liquidity' ? config.pricing.liquidityBoostCost :
                                 config.pricing.premiumLaunchCost;
        
        // Get current token balance
        const currentBalance = tokenData.userBalance || 0;
        
        // Get current token price
        const tokenPrice = await getTokenPriceHandler(tokenAddress);
        
        // Calculate current value
        const currentValue = (currentBalance / 10**9) * tokenPrice;
        
        // Calculate profit/loss
        const profitLoss = currentValue - initialInvestment;
        const percentage = (profitLoss / initialInvestment) * 100;
        
        profitData.set(tokenAddress, {
            tokenAddress,
            tokenName: tokenData.name,
            tokenSymbol: tokenData.symbol,
            initialInvestment,
            currentBalance,
            tokenPrice,
            currentValue,
            profitLoss,
            percentage,
            lastUpdated: new Date(),
            profitChange: 0
        });
        
        logger.info(`Initialized profit data for token ${tokenAddress}`);
    } catch (error) {
        logger.error(`Error initializing profit data for ${tokenAddress}:`, error);
        throw error;
    }
}

async function updateProfitData(tokenAddress, data) {
    try {
        // Get current token price
        const tokenPrice = await getTokenPriceHandler(tokenAddress);
        
        // Get current token balance
        const tokenData = await getTokenDataHandler(tokenAddress);
        const currentBalance = tokenData.userBalance || 0;
        
        // Calculate current value
        const currentValue = (currentBalance / 10**9) * tokenPrice;
        
        // Calculate profit/loss
        const profitLoss = currentValue - data.initialInvestment;
        const percentage = (profitLoss / data.initialInvestment) * 100;
        
        // Calculate profit change
        const profitChange = Math.abs(percentage - data.percentage);
        
        // Update data
        profitData.set(tokenAddress, {
            ...data,
            currentBalance,
            tokenPrice,
            currentValue,
            profitLoss,
            percentage,
            lastUpdated: new Date(),
            profitChange
        });
    } catch (error) {
        logger.error(`Error updating profit data for ${tokenAddress}:`, error);
    }
}

async function notifyProfitChange(bot, tokenAddress, data) {
    try {
        const chatId = data.chatId; // This would be stored when token is created
        
        if (data.percentage > 0) {
            bot.sendMessage(chatId, `🟢 Profit alert for ${data.tokenName}: ${data.percentage.toFixed(2)}% (${data.profitLoss.toFixed(4)} SOL)`);
        } else {
            bot.sendMessage(chatId, `🔴 Loss alert for ${data.tokenName}: ${data.percentage.toFixed(2)}% (${data.profitLoss.toFixed(4)} SOL)`);
        }
    } catch (error) {
        logger.error('Error sending profit notification:', error);
    }
}

module.exports = { 
    startProfitTracking,
    getProfitInfo,
    initializeProfitData
};