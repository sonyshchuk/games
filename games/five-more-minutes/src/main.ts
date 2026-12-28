import { App } from './app';
const app = new App(document.querySelector<HTMLCanvasElement>('#gl')!);
if (import.meta.env.DEV) void import('./dev').then(d => Object.assign(window, { game: app, dev: d.makeDev(app) }));
