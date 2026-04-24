const { Connection, PublicKey, Keypair } = require('@solana/web3.js');
const { PumpFunSDK } = require('@pump-fun/pump-sdk');
const logger = require('../utils/logger');
const config = require('../utils/config');

const connection = new Connection(config.solana.rpcUrl);
const mainWallet = Keypair.fromSecretKey(Buffer.from(config.solana.privateKey, 'base64'));

// Initialize Pump.fun SDK
const sdk = new PumpFunSDK(
  connection,
  mainWallet
);

async function createTokenOnPumpFun(tokenData, launchType = 'basic') {
  try {
    logger.info(`Creating ${launchType} token on Pump.fun`);
    
    // Prepare token metadata
    const metadata = {
      name: tokenData.name,
      symbol: tokenData.symbol,
      description: tokenData.description,
      twitter: tokenData.twitter || null,
      telegram: tokenData.telegram || null,
      website: tokenData.website || null,
      file: tokenData.imageUrl || null
    };
    
    // Create token with bonding curve
    const { bondingCurveKey, mintKey } = await sdk.createToken(
      metadata,
      tokenData.supply * 10**9, // Convert to smallest unit
      {
        priorityFee: 0.0005, // Priority fee in SOL
        slippage: 0.01 // 1% slippage
      }
    );
    
    logger.info(`Token created successfully! Mint: ${mintKey.toString()}, Bonding Curve: ${bondingCurveKey.toString()}`);
    
    // Add liquidity based on launch type
    let liquidityAmount = 0;
    if (launchType === 'liquidity') {
      liquidityAmount = config.pricing.liquidityBoostCost;
    } else if (launchType === 'premium') {
      liquidityAmount = config.pricing.premiumLaunchCost;
    }
    
    if (liquidityAmount > 0) {
      await addLiquidity(mintKey, liquidityAmount);
    }
    
    return {
      success: true,
      mintKey: mintKey.toString(),
      bondingCurveKey: bondingCurveKey.toString(),
      launchType
    };
  } catch (error) {
    logger.error('Error creating token on Pump.fun:', error);
    throw error;
  }
}

async function addLiquidity(mintKey, amountSol) {
  try {
    // Add liquidity using the SDK
    const result = await sdk.addLiquidity(
      new PublicKey(mintKey),
      amountSol * 10**9, // Convert to lamports
      {
        priorityFee: 0.0005,
        slippage: 0.01
      }
    );
    
    logger.info(`Added ${amountSol} SOL of liquidity to token ${mintKey.toString()}`);
    return result;
  } catch (error) {
    logger.error('Error adding liquidity:', error);
    throw error;
  }
}

async function sellAllTokens(mintKey) {
  try {
    // Get token balance
    const tokenBalance = await sdk.getTokenBalance(new PublicKey(mintKey));
    
    if (tokenBalance === 0) {
      throw new Error('No tokens to sell');
    }
    
    // Sell all tokens
    const result = await sdk.sell(
      new PublicKey(mintKey),
      tokenBalance,
      {
        priorityFee: 0.0005,
        slippage: 0.01
      }
    );
    
    logger.info(`Sold all tokens for ${result.solReceived} SOL`);
    return {
      success: true,
      tokensSold: tokenBalance,
      solReceived: result.solReceived,
      transactionId: result.signature
    };
  } catch (error) {
    logger.error('Error selling tokens:', error);
    throw error;
  }
}

async function getTokenPrice(mintKey) {
  try {
    const price = await sdk.getTokenPrice(new PublicKey(mintKey));
    return price;
  } catch (error) {
    logger.error('Error getting token price:', error);
    throw error;
  }
}

async function getTokenData(mintKey) {
  try {
    const tokenData = await sdk.getTokenData(new PublicKey(mintKey));
    return tokenData;
  } catch (error) {
    logger.error('Error getting token data:', error);
    throw error;
  }
}

module.exports = {
  createTokenOnPumpFun,
  addLiquidity,
  sellAllTokens,
  getTokenPrice,
  getTokenData
};