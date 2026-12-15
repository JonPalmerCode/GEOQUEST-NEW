import { viteSingleFile } from 'vite-plugin-singlefile';
// Offline build: everything (three.js, code, styles) inlined into one HTML file that runs by double-click.
export default { base: './', plugins: [viteSingleFile()], build: { outDir: 'dist-single', chunkSizeWarningLimit: 2000 } };
