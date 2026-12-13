import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { SmoothScrollProvider } from './components/animations/SmoothScrollProvider';
import App from './App.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <BrowserRouter>
          <SmoothScrollProvider>
            <App />
          </SmoothScrollProvider>
        </BrowserRouter>
      </AuthProvider>
    </MotionConfig>
  </StrictMode>
);
