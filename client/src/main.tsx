import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import PlanView from './pages/PlanView';
import './index.css';

function renderApp() {
  const path = window.location.pathname;
  if (path.startsWith('/plan/')) {
    ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
      <React.StrictMode>
        <PlanView />
      </React.StrictMode>,
    );
    return;
  }

  ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}

renderApp();
