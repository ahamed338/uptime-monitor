# scripts/setup.sh
#!/bin/bash

echo "Setting up Uptime Monitor..."

# Setup backend
echo "Setting up backend..."
cd backend
npm install

# Setup frontend
echo "Setting up frontend..."
cd ../frontend
npm install

echo "Setup complete!"
echo "Run 'npm run dev' from the root directory to start development servers."