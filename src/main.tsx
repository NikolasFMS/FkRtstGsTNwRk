import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register scoped Service Worker for full offline play without colliding with other GitHub Pages apps
registerSW({immediate: true});

createRoot(document.getElementById('root')!).render(<App />);
