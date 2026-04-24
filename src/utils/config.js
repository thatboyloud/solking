require('dotenv').config();

module.exports = {
    telegram: {
        botToken: process.env.TELEGRAM_BOT_TOKEN
    },
    solana: {
        network: process.env.SOLANA_NETWORK || 'mainnet-beta',
        rpcUrl: process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
        privateKey: process.env.SOLANA_PRIVATE_KEY
    },
    pricing: {
        basicTokenCost: parseFloat(process.env.BASIC_TOKEN_COST) || 0.01,
        liquidityBoostCost: parseFloat(process.env.LIQUIDITY_BOOST_COST) || 0.05,
        premiumLaunchCost: parseFloat(process.env.PREMIUM_LAUNCH_COST) || 0.1
    },
    liquidity: {
        maxWallets: parseInt(process.env.MAX_WALLETS_FOR_BOOSTING) || 10,
        defaultAmount: parseFloat(process.env.DEFAULT_BOOST_AMOUNT_SOL) || 0.1,
        minTimeBetweenTransactions: parseInt(process.env.MIN_TIME_BETWEEN_TRANSACTIONS_MS) || 2000
    },
    profit: {
        updateInterval: parseInt(process.env.PROFIT_UPDATE_INTERVAL_MS) || 30000
    },
    logging: {
        level: process.env.LOG_LEVEL || 'info'
    }
};