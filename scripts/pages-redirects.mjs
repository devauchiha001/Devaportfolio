import { readdir, writeFile, readFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
const origin = 'https://devarajtech.vercel.app';
const root = 'dist';
async function visit(dir) {
  for (const item of await readdir(dir, {withFileTypes:true})) {
    const file = join(dir, item.name);
    if (item.isDirectory()) await visit(file);
    else if (item.name === 'index.html') {
      const path = relative(root, dir).split(sep).map(encodeURIComponent).join('/');
      const url = origin + '/' + (path ? path+'/' : '');
      await writeFile(file, `<!doctype html><html lang="en"><head>
<meta charset="utf-8"><title>Devaraj J. — Portfolio moved</title>
<link rel="canonical" href="${url}">
<script>location.replace("${url}"+location.search+location.hash)</script>
<meta http-equiv="refresh" content="0;url=${url}">
</head><body><a href="${url}">Continue to Devaraj’s portfolio</a></body></html>`);
    }
  }
}
await visit(root);
await writeFile(join(root,'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n');
await writeFile(join(root,'sitemap.xml'),await readFile(join(root,'sitemap.xml'),'utf8').then(s=>s.replaceAll('https://devauchiha001.github.io/Devaportfolio/',origin+'/')));
