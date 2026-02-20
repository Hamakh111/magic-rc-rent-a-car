import React from 'react';
import './index.css';

// Fix for HashRouter: Redirect /admin to /#/admin-login if accessed directly
if (window.location.pathname === '/admin' || window.location.pathname === '/admin/') {
  window.location.replace('/#/admin-login');
}

import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
