import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const json=n=>JSON.parse(read('src/data/'+n+'.json'));
const atlas=Object.fromEntries(['orders','payments','messages'].map(k=>[k,json(k)]));
test('publication contract: old hash positions retained; no broken guide target',()=>{
 const base=execFileSync('git',['show','b903a4860cb3027a5479b38d7df3dde22de34ff3:index.html'],{maxBuffer:4e6}).toString();
 const old=JSON.parse(base.match(/const ATLAS=(.+?);<\/script>/s)[1]);
 old.messages.sequence[0].bands={'1':'目标 A　商品投递','3':'目标 B　站内投递'};
 for (const [m,d] of Object.entries(old))for (const k of ['er','sequence','lanes'])
   assert.deepEqual(atlas[m][k].slice(0,d[k].length),d[k]);
 const totals=['er','sequence','lanes'].map(k=>Object.values(atlas).reduce((n,v)=>n+v[k].length,0));assert.deepEqual(totals,[6,16,4]);
 const guides=json('integration');assert.equal(guides.length,37);assert.equal(new Set(guides.map(x=>x.id)).size,37);
 for (const g of guides)for(const link of g.links||[]){const [m,k,j]=link.slice(1).split('/');assert.ok(atlas[m]?.[k]?.[(+j||1)-1],link)}
 for (const d of Object.values(atlas))for(const s of d.sequence)for(const [f,t] of s.rows){assert.ok(s.actors[f]&&s.actors[t],s.title)}
});
test('publication contract: physical keys, field order and diagrams cover the verified schema',()=>{
 const {tables:t,spreads,revision}=json('schema');assert.equal(revision,'51122e59999d45d93b7b081fab6422d53dece451');
 const n=(f)=>Object.values(t).reduce((s,v)=>s+f(v),0);
 assert.deepEqual([Object.keys(t).length,n(v=>v.fields.length),...['pk','unique','indexes','references'].map(k=>n(v=>Object.keys(v[k]).length))],[14,190,14,20,21,15]);
 assert.deepEqual(Object.values(spreads).flat().sort(),Object.keys(t).sort());
 for(const v of Object.values(t)){const c=v.fields.map(f=>f.name);
 assert.equal(c.length,new Set(c).size);
 for(const k of [...v.pk,...Object.values(v.unique).flat(),...Object.values(v.indexes).flat(),...Object.keys(v.references)]) assert.ok(c.includes(k),k);
 for(const {table,column} of Object.values(v.references))assert.ok(t[table].fields.some(x=>x.name===column),table+'.'+column);
 }
 assert.ok(Object.values(t.order_invoice.unique).some(cols=>cols.join()==='order_id'));
});
test('build is reproducible, both entry points identical, single file without runtime CDN',()=>{
 const cmd=()=>execFileSync(process.execPath,['scripts/build.mjs']);
 cmd();const a=read('index.html');cmd();assert.equal(read('index.html'),a);assert.equal(read('dist/交易架构图册.html'),a);
 assert.ok(!/<(?:script|link|iframe|img)\b[^>]*(?:href|src)=["']https?:/i.test(a));
 assert.ok(a.includes('class="shell paperShell"')&&a.includes('id="orders/er"'));
 assert.ok(a.includes('id="release-trigger"')&&a.includes('id="version-dialog"')&&a.includes('id="versions"'));
 assert.equal(read('CNAME').trim(),'diagrams.clrock.cn');
});
test('each HTTP guide maps to a verified method and backend controller route (not a UI-only label)',()=>{
 const matrix=JSON.parse(read('test/verified-routes.json')),known=new Set(Object.values(matrix.controllers).flat());
 assert.equal(matrix.revision,json('schema').revision);
 const http=json('integration').filter(g=>['GET','POST','服务间 POST'].includes(g.method));
 assert.equal(http.length,33);for(const g of http){const method=g.method.endsWith('POST')?'POST':'GET';assert.ok(known.has(method+' '+g.path),g.title+': '+g.path)}
});
