import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import "./index.css";

const root = ReactDOM.createRoot(document.getElementById('root'));
if (window.location.search !== '?birthday') window.location.replace('./game.html');
else root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
