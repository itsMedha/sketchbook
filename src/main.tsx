import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource/caveat/400.css';
// Layout v3 notes: Caveat 600 (statements, label values) and 700 (card title).
import '@fontsource/caveat/600.css';
import '@fontsource/caveat/700.css';
import '@fontsource/space-mono/400.css';
import './styles/tokens.css';
import './styles/global.css';
import App from './App';

const root = document.getElementById('root');
if (!root) throw new Error('#root not found');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
