require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const logger = require('./utils/logger');
const config = require('./utils/config');
const { initializeCommands } = require('./bot/commands');
const { initializeHandlers } = require('./bot/handlers');
const { startProfitTracking } = require('./services/profitTracker');

const token = config.telegram.botToken;
const bot = new TelegramBot(token, { polling: true });

// Initialize bot commands and handlers
initializeCommands(bot);
initializeHandlers(bot);

// Start profit tracking service
startProfitTracking(bot);

// Welcome message
bot.onText(/\/start/, (msg) => {
    const welcomeText = `
👑 Welcome to SolKing - Your Pump.fun Token Launcher!

🚀 Features:
• Create tokens on Pump.fun
• Sell all tokens at once
• Live profit tracking
• Artificial liquidity boosting

📋 Commands:
/create [type] - Create a token (basic/liquidity/premium)
/sell [address] - Sell all tokens
/profit [address] - Check profit
/prices - View pricing options

Let's create your first token! Use /create basic to get started.
    `;
    bot.sendMessage(msg.chat.id, welcomeText, { parse_mode: 'Markdown' });
});

logger.info('SolKing started successfully');

// Handle graceful shutdown
process.on('SIGINT', () => {
    logger.info('Shutting down SolKing...');
    bot.stopPolling();
    process.exit(0);
});

module.exports = bot;