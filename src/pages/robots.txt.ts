import type {APIRoute} from 'astro';
export const GET:APIRoute=()=>new Response('User-agent: *\nAllow: /\nSitemap: https://devauchiha001.github.io/Devaportfolio/sitemap.xml\n',{headers:{'Content-Type':'text/plain'}});
