import './pdf-worker'; // Import PDF worker initialization first
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import './font.css'; // Import the Tomorrow font

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
