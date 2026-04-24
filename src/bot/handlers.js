const { createTokenOnPumpFun } = require('../blockchain/pumpfun');
const logger = require('../utils/logger');

function initializeHandlers(bot) {
    // Handle text messages for token creation process
    bot.on('message', async (msg) => {
        const chatId = msg.chat.id;
        const text = msg.text;
        
        if (!global.userSessions || !global.userSessions[chatId]) return;
        
        const session = global.userSessions[chatId];
        
        switch (session.step) {
            case 'name':
                session.name = text;
                session.step = 'symbol';
                bot.sendMessage(chatId, 'What\'s the token symbol (ticker)?');
                break;
                
            case 'symbol':
                session.symbol = text;
                session.step = 'supply';
                bot.sendMessage(chatId, 'What\'s the total supply?');
                break;
                
            case 'supply':
                session.supply = parseInt(text);
                session.step = 'description';
                bot.sendMessage(chatId, 'Provide a description for your token:');
                break;
                
            case 'description':
                session.description = text;
                session.step = 'twitter';
                bot.sendMessage(chatId, 'What\'s the Twitter handle? (Type "skip" to continue without)');
                break;
                
            case 'twitter':
                session.twitter = text === 'skip' ? null : text;
                session.step = 'telegram';
                bot.sendMessage(chatId, 'What\'s the Telegram group? (Type "skip" to continue without)');
                break;
                
            case 'telegram':
                session.telegram = text === 'skip' ? null : text;
                session.step = 'website';
                bot.sendMessage(chatId, 'What\'s the website URL? (Type "skip" to continue without)');
                break;
                
            case 'website':
                session.website = text === 'skip' ? null : text;
                session.step = 'image';
                bot.sendMessage(chatId, 'Send an image for your token (or type "skip" to continue without image):');
                break;
                
            case 'image':
                if (text !== 'skip') {
                    // Handle image upload
                    session.imageUrl = text; // In a real implementation, you'd upload to IPFS
                }
                await createToken(chatId, session);
                delete global.userSessions[chatId];
                break;
        }
    });
}

async function createToken(chatId, tokenData) {
    try {
        bot.sendMessage(chatId, '🔄 Creating token on Pump.fun... This may take a moment.');
        
        const result = await createTokenOnPumpFun(tokenData, tokenData.launchType);
        
        const successText = `
✅ *Token Created Successfully!*
🪙 Token Name: ${tokenData.name}
📈 Symbol: ${tokenData.symbol}
🔗 Mint Address: ${result.mintKey}
💰 Bonding Curve: ${result.bondingCurveKey}
🚀 Launch Type: ${tokenData.launchType}

View on Pump.fun: [Click Here](https://pump.fun/${result.mintKey})
        `;
        
        bot.sendMessage(chatId, successText, { parse_mode: 'Markdown' });
        
    } catch (error) {
        console.error('Error creating token:', error);
        bot.sendMessage(chatId, `❌ Error creating token: ${error.message}`);
    }
}

module.exports = { initializeHandlers };