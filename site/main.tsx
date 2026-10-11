import {createRoot} from 'react-dom/client';
import data from '#site-data';
import {App} from './App.tsx';
import type {Route} from './types.ts';
import './style.css';

const settings = JSON.parse(document.getElementById('site-settings')!.textContent!) as {route: Route; base: string};
createRoot(document.getElementById('root')!).render(<App data={data} {...settings} />);
