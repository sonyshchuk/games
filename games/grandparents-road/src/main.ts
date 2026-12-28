import './style.css';
import { App } from './app';
const app = new App(); void app.start();
if (import.meta.env.DEV) void import('./dev').then(m => { (window as unknown as { dev: unknown }).dev = m.makeDev(app); });
