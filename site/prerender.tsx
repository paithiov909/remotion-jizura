import {renderToString} from 'react-dom/server';
import {App} from './App.tsx';
import type {Route, SiteData} from './types.ts';
export const render = (data: SiteData, route: Route, base: string) => renderToString(<App data={data} route={route} base={base} />);
