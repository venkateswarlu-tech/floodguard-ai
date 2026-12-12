import React from 'react';
import ReactDOM from 'react-dom/client';
import axios from 'axios';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { FloodDataProvider } from './context/FloodDataContext.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';
import './index.css';

// Set API base URL immediately at startup for Vercel -> Render production deployments
const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
if (rawApiUrl) {
  axios.defaults.baseURL = rawApiUrl;
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LanguageProvider>
      <AuthProvider>
        <FloodDataProvider>
          <App />
        </FloodDataProvider>
      </AuthProvider>
    </LanguageProvider>
  </React.StrictMode>
);
