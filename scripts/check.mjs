/* Checks that every game follows the common structure. Run: node scripts/check.mjs
   What the structure is and why: .claude/skills/board-games/SKILL.md */
import {readFileSync,readdirSync,existsSync,statSync} from 'node:fs';
import {join,dirname,normalize} from 'node:path';

const FILES=['index.html','style.css','app.js','NOTES.md'];
const SECTIONS=['overview','setup','turn','scoring','faq'];
const NOT_GAMES=['scripts','node_modules'];
const root=process.argv[2]||'.';
const problems=[];
const read=p=>readFileSync(join(root,p),'utf8');
const shelf=read('index.html');
const games=readdirSync(root).filter(d=>!d.startsWith('.')&&!NOT_GAMES.includes(d)&&statSync(join(root,d)).isDirectory());

function links(page,html){
  const all=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),ids=new Set(all);
  for(const id of ids)if(all.indexOf(id)!==all.lastIndexOf(id))problems.push(`${page}: id "${id}" is used more than once`);
  for(const [,url] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)){
    if(/^(https?:|mailto:|data:)/.test(url))continue;
    if(url.startsWith('/')){problems.push(`${page}: "${url}" starts with a slash. Use a relative link`);continue}
    const [path,hash]=url.split('#');
    if(!path){if(hash&&!ids.has(hash)&&!/^mission-\d+$/.test(hash))problems.push(`${page}: nothing on the page has id "${hash}"`);continue}
    let file=normalize(join(dirname(page),path.split('?')[0]));
    if(path.split('?')[0].endsWith('/'))file=join(file,'index.html');
    if(!existsSync(join(root,file)))problems.push(`${page}: "${url}" does not exist`);
  }
  for(const [,url] of html.matchAll(/<(?:img|video|audio|iframe|source|embed|object)\b[^>]*(?:src|data)="(https?:[^"]+)"/g))
    problems.push(`${page}: loads ${url} from another site. Link to it instead`);
}

links('index.html',shelf);
for(const g of games){
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(g))problems.push(`${g}/: use lowercase letters, numbers and hyphens`);
  const missing=FILES.filter(f=>!existsSync(join(root,g,f)));
  missing.forEach(f=>problems.push(`${g}/${f} is missing`));
  if(!shelf.includes(`href="${g}/"`))problems.push(`index.html: no box for ${g}/`);
  if(missing.includes('index.html'))continue;
  const page=`${g}/index.html`,html=read(page);
  links(page,html);
  let last=-1;
  for(const id of SECTIONS){
    const at=html.search(new RegExp(`\\bid="${id}"`));
    if(at<0)problems.push(`${page}: no section with id "${id}"`);
    else{if(at<last)problems.push(`${page}: "${id}" comes too early. The order is ${SECTIONS.join(', ')}`);last=at}
  }
  if(!html.includes('href="../"'))problems.push(`${page}: no link back to the shelf ("../")`);
  if(!/class="[^"]*\bcover\b/.test(html))problems.push(`${page}: no cover (an element with the class "cover")`);
  if(!/<html lang="/.test(html))problems.push(`${page}: <html> has no lang`);
  if(!/name="description" content="[^"]+"/.test(html))problems.push(`${page}: no description`);
  if(!/fan-made/i.test(html)||!/not affiliated/i.test(html))problems.push(`${page}: say that it is fan-made and not affiliated with the publisher`);
  if(/TODO/.test(html))problems.push(`${page}: a TODO from the template is left`);
  if(!missing.includes('NOTES.md')){
    const n=read(`${g}/NOTES.md`);
    if(!n.includes('## Sources and what was checked'))problems.push(`${g}/NOTES.md: no "Sources and what was checked"`);
    if(/TODO/.test(n))problems.push(`${g}/NOTES.md: a TODO from the template is left`);
  }
}
if(problems.length){console.error(problems.join('\n'));process.exit(1)}
console.log(`${games.length} games follow the structure: ${games.join(', ')}`);
