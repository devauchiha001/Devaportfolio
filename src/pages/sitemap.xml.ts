import type {APIRoute} from 'astro';
import {projects} from '../data/projects';
export const GET:APIRoute=({site})=>{const base=new URL(import.meta.env.BASE_URL.replace(/\/$/,'')+'/',site);const urls=[base.href,...projects.map(p=>new URL('projects/'+p.slug+'/',base).href)];return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+u+'</loc></url>').join('')+'</urlset>',{headers:{'Content-Type':'application/xml'}})};

