import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Performance optimization: enable concurrent features and strict mode
const root = createRoot(document.getElementById("root")!, {
  identifierPrefix: 'react-app'
});

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
