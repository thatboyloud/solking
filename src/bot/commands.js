const { sellAllTokensHandler } = require('../blockchain/tokenOperations');
const { getProfitInfo } = require('../services/profitTracker');
const { getPricingInfo } = require('../services/pricing');

function initializeCommands(bot) {
    // Sell command
    bot.onText(/\/sell (.+)/, async (msg, match) => {
        const chatId = msg.chat.id;
        const tokenAddress = match[1];
        
        try {
            bot.sendMessage(chatId, `🔄 Selling all tokens for ${tokenAddress}...`);
            const result = await sellAllTokensHandler(tokenAddress);
            
            const sellText = `
✅ *Sale Successful!*
🪙 Tokens Sold: ${result.tokensSold / 10**9}
💰 SOL Received: ${result.solReceived.toFixed(6)} SOL
📄 Transaction: [View on Solscan](https://solscan.io/tx/${result.transactionId})
            `;
            
            bot.sendMessage(chatId, sellText, { parse_mode: 'Markdown' });
        } catch (error) {
            bot.sendMessage(chatId, `❌ Error selling tokens: ${error.message}`);
        }
    });
    
    // Profit command
    bot.onText(/\/profit (.+)/, async (msg, match) => {
        const chatId = msg.chat.id;
        const tokenAddress = match[1];
        
        try {
            const profitInfo = await getProfitInfo(tokenAddress);
            const profitText = `
📊 *Profit Report for ${profitInfo.tokenName}*
💰 Current Value: ${profitInfo.currentValue.toFixed(6)} SOL
💸 Initial Investment: ${profitInfo.initialInvestment.toFixed(6)} SOL
📈 Profit/Loss: ${profitInfo.profitLoss.toFixed(6)} SOL (${profitInfo.percentage.toFixed(2)}%)
💵 Token Price: ${profitInfo.tokenPrice.toFixed(10)} SOL
            `;
            bot.sendMessage(chatId, profitText, { parse_mode: 'Markdown' });
        } catch (error) {
            bot.sendMessage(chatId, `❌ Error getting profit info: ${error.message}`);
        }
    });
    
    // Prices command
    bot.onText(/\/prices/, async (msg) => {
        const chatId = msg.chat.id;
        
        try {
            const pricingInfo = await getPricingInfo();
            const priceText = `
💰 *SolKing Pricing Options*

🟢 Basic Token Creation: ${pricingInfo.basic} SOL
- Simple token creation
- Basic metadata
- No liquidity boost

🟡 Token with Liquidity Boost: ${pricingInfo.liquidity} SOL
- Token creation
- Artificial liquidity boost
- Enhanced visibility

🔴 Premium Launch: ${pricingInfo.premium} SOL
- Token creation
- Maximum liquidity boost
- Marketing package
- Priority support
            `;
            bot.sendMessage(chatId, priceText, { parse_mode: 'Markdown' });
        } catch (error) {
            bot.sendMessage(chatId, `❌ Error getting pricing info: ${error.message}`);
        }
    });
    
    // Create token command
    bot.onText(/\/create (.+)/, async (msg, match) => {
        const chatId = msg.chat.id;
        const launchType = match[1] || 'basic'; // Default to basic
        
        if (!['basic', 'liquidity', 'premium'].includes(launchType)) {
            bot.sendMessage(chatId, '❌ Invalid launch type. Use: basic, liquidity, or premium');
            return;
        }
        
        // Start token creation process
        startTokenCreationProcess(bot, chatId, launchType);
    });
}

function startTokenCreationProcess(bot, chatId, launchType) {
    // Store user session
    if (!global.userSessions) global.userSessions = {};
    global.userSessions[chatId] = { 
        step: 'name', 
        launchType 
    };
    
    const typeText = launchType === 'basic' ? 'Basic' : 
                   launchType === 'liquidity' ? 'with Liquidity Boost' : 
                   'Premium';
    
    bot.sendMessage(chatId, `🚀 Let's create a ${typeText} token on Pump.fun!\n\nFirst, what's the token name?`);
}

module.exports = { initializeCommands };