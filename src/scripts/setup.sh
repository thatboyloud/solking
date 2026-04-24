#!/bin/bash

echo "👑 Setting up SolKing..."

# Install dependencies
npm install

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    cp .env.example .env
    echo "📝 Created .env file from template. Please update it with your values."
fi

# Create logs directory
mkdir -p logs

echo "✅ Setup complete! Please update your .env file and run 'npm start' to begin."
echo "🚀 To start SolKing, run: npm start"