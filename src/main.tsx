import '@fontsource-variable/archivo/standard.css';
import '@fontsource/courier-prime/latin-400.css';
import '@fontsource/courier-prime/latin-700.css';
import './styles/tokens.css';
import './styles/app.css';
import './styles/game.css';
import './styles/show.css';
import './styles/extra.css';
import './styles/acts.css';
import './styles/now.css';
import './styles/deck.css';
import './styles/intro.css';
import './styles/film.css';
import './styles/motion.css';
import './styles/depth.css';
import './styles/idle.css';
import './styles/stage.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { startApp } from './pwa';
import { startMotion } from './ui/motion';
import { startPress } from './ui/press';
import { startSound } from './ui/sound';
import { startSubmit } from './ui/submit';

startMotion();
startPress();
startSound();
startSubmit();
const start = () => createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);

if (import.meta.env.VITE_DEMO) void import('./demo').then(({ startDemo }) => startDemo()).then(start);
else {
  startApp();
  start();
}
