import { defineConfig } from 'astro/config';
const vercel = process.env.VERCEL === '1';
export default defineConfig({
  site: vercel ? 'https://' + (process.env.VERCEL_PROJECT_PRODUCTION_URL || 'devarajtech.vercel.app') : 'https://devauchiha001.github.io',
  base: vercel ? '/' : '/Devaportfolio',
  output: 'static'
});
