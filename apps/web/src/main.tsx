import { createRoot } from 'react-dom/client';
import { App } from './App.js';
import { applyReducedMotion } from './utils/prefs.js';
import './styles.css';

applyReducedMotion();

// StrictMode intentionally omitted: it double-invokes effects in dev, which
// would open two Colyseus connections (and risk matching you against yourself).
createRoot(document.getElementById('root')!).render(<App />);
