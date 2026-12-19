import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('public/assets',{recursive:true});
for(const name of ['careerforge-live-screenshot.png','smart-study-live-screenshot.png','Devaraj-J-Resume.pdf']) await copyFile('assets/'+name,'public/assets/'+name);
