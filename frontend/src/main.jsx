import React from 'react'
import ReactDOM from 'react-dom/client'
import { Auth0Provider } from '@auth0/auth0-react'
import App from './App.jsx'
import './index.css' // This imports the CSS we defined above

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Auth0Provider
      domain="dev-8nvewpatlsv0c332.us.auth0.com"
      clientId="HGZGhmsjY6q3g1Pjylz6a8qevVB2rVDD"
      authorizationParams={{
        redirect_uri: window.location.origin
      }}
      cacheLocation="localstorage" // Ensure this is set
      useRefreshTokens={true} // Add this for Safari
    >
      <App />
    </Auth0Provider>
  </React.StrictMode>,
)