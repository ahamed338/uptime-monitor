# scripts/deploy.sh
#!/bin/bash

echo "Deploying Uptime Monitor..."

# Deploy backend
echo "Deploying backend..."
cd backend
npm run deploy

# Deploy frontend
echo "Deploying frontend..."
cd ../frontend
npm run build

echo "Deployment complete!"