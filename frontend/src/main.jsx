import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './styles/common.css';
import './styles/index.css';
import './styles/auth.css';
import './styles/dashboard.css';
import './styles/opportunities.css';
import './styles/applications.css';
import './styles/profile.css';
import './styles/ai.css';
import './styles/workspace.css';
import { ThemeProvider } from './contexts/ThemeContext';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);
