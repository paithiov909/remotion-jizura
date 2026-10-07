import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
import {catalogMedia} from '../catalog/media.mjs';
import {prepareComparisonAssets} from '../../scripts/prepare-assets.mjs';
export default defineConfig(async () => ({
  plugins: [{name: 'catalog-media', configureServer(server) {server.middlewares.use(catalogMedia);}}],
  root: fileURLToPath(new URL('.', import.meta.url)),
  publicDir: await prepareComparisonAssets(),
  build: {outDir: fileURLToPath(new URL('../../artifacts/remotion/stage07/player', import.meta.url))},
}));
