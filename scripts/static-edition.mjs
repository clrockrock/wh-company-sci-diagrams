// Server-render graph geometry from the very same drawing functions used in the reader.
// Only pure helpers run here: no browser, subprocess, remote requests or third-party build dependencies.
import vm from 'node:vm';
export function makeEdition({atlas,guides,schema,version,read,files,log}) {
 const ctx=vm.createContext({ATLAS:atlas,GUIDES:guides,SCHEMA:schema,window:{innerWidth:1440},history:{state:null},location:{hash:''}});
 const evalIn=(src)=>vm.runInContext(src,ctx);
 for(const f of files)evalIn(read('src/'+f+'.js'));
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const forms={er:'实体关系图',sequence:'时序图',lanes:'泳道图'};
 const article=(id,body)=>'<article class="paperPage'+(id==='orders/er'?' paperDefault':'')+'" id="'+esc(id)+'">'+body+'</article>';
 const a=(id,x)=>'<a href="#'+esc(id)+'">'+esc(x)+'</a>';
 const brand=read('src/document.html').match(/<div class="brand">.*?<\/small><\/div><\/div>/s)[0];
 const art=evalIn('lightArt()').replace(/^<svg[^>]+>/,'<symbol id="paper-art" viewBox="0 0 365 156">').replace(/<\/svg>$/,'</symbol>').replace(/id="(pt|plate)"/g,'id="paper-$1"').replace(/url\(#(pt|plate)\)/g,'url(#paper-$1)');
 const banner='<svg class="heroArtSvg" viewBox="0 0 365 156" aria-hidden="true"><use href="#paper-art"></use></svg>';
 const all=[],nav=[];let first='',serial=0;
 const hero=(tag,title,caption)=>'<header class="hero"><div><div class="eyebrow"><span class="tag-dot"></span> '+esc(tag)+'</div><h1>'+esc(title)+'</h1><p>'+esc(caption)+'</p></div>'+banner+'</header>';
 for(const [m,d] of Object.entries(atlas)){
  const links=[];
  for(const [k,label] of Object.entries(forms)){
   for(const [i,s] of d[k].entries()){
    const key=m+'/'+k+(i?'/'+(i+1):'');links.push(a(key,s.short||s.title));ctx.sk=k;ctx.scene=s;ctx.namekey=key;
    const focus=k==='er'?Math.max(0,s.nodes.findIndex(n=>n[0]===s.root)):m==='payments'&&i===0&&k==='sequence'?3:0;
    ctx.focusN=focus;
    const draw=small=>{
     ctx.small=small;
     const svg=evalIn("(()=>{const g=sk==='er'?(small?smallTopology(scene,focusN):topology(scene,focusN)):sk==='lanes'?swim(scene,focusN,small):flow(scene,focusN,small);return svgWrap(g.w,g.h,scene.title,scene.caption,g.body)})()");
     const stamp='ps'+(++serial)+'-';
     return svg.replace(/id="([^"]+)"/g,(_,v)=>'id="'+stamp+v+'"').replace('aria-labelledby="svgTitle svgDesc"','aria-labelledby="'+stamp+'svgTitle '+stamp+'svgDesc"').replace(/url\(#([^)]*)\)/g,(_,v)=>'url(#'+stamp+v+')').replace(/ (?:role="button"|tabindex="0")/g,'');
    };
    const wide=draw(false),compact=draw(true);
    const plots='<div class="paperPlate paperWide">'+wide+'</div><div class="paperPlate paperCompact">'+compact+'</div>';
    const text=s.rows.map(r=>k==='er'?r[0]+' ('+r[1]+') · '+r[2]+' · '+r[4]+' ('+r[3]+')，'+(r[5]?'业务关联':'外键约束'):k==='sequence'?s.actors[r[0]]+' → '+s.actors[r[1]]+'：'+r[2]:s.actors[r[0]]+'：'+r[1]);
    const tabs=Object.entries(forms).map(([kk,l])=>a(m+'/'+kk,l)).join(' · ');
    const inspector=k==='er'?[s.nodes[focus][0],s.nodes[focus][2]]:k==='sequence'?[s.rows[focus][2],s.actors[s.rows[focus][0]]+' → '+s.actors[s.rows[focus][1]]]:[s.rows[focus][1],s.actors[s.rows[focus][0]]];
    const body=hero(d.nav+' / '+label,s.short||s.title,s.caption)+'<nav class="workbar">'+tabs+'</nav><div class="workarea"><section class="figure"><div class="figure-toolbar">'+esc(s.title)+'</div>'+plots+'<details class="paperText"><summary>图版文字</summary><ol>'+text.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></details><div class="notes">'+(s.notes||[]).map(([t,b])=>'<article class="note"><h3>'+esc(t)+'</h3><p>'+esc(b)+'</p></article>').join('')+'</div>'+evalIn('schemaSpread(namekey)')+'</section><aside class="inspector"><div class="insph">读图注释 <i>FIELD NOTE</i></div><p class="focusTitle">'+esc(inspector[0])+'</p><p>'+esc(inspector[1])+'</p></aside></div>';
    const page=article(key,body);if(key==='orders/er')first=page;else all.push(page);
   }
  }nav.push('<details><summary>'+esc(d.nav)+'</summary>'+links.join('')+'</details>');
 }
 for(const t of guides){ctx.t=t;const content=evalIn('taskPage(t)').replace(/<button[^>]*class="copyCode"[^>]*>.*?<\/button>/gs,'').replace(/ id="[^"]*"/g,'');all.push(article('integration/'+t.id,content))}
 all.push(article('integration',hero('开发 / INTEGRATION','对接指南','按业务模块查询字段、示例及联调条件。')+Object.keys(atlas).map(k=>'<section class="paperDept"><h2>'+esc(atlas[k].nav)+'</h2>'+guides.filter(t=>t.module===k).map(t=>a('integration/'+t.id,t.title)).join('')+'</section>').join('')));
 const facts=evalIn('facts');const checks=()=>facts.map(([id,title,explain,m,k,j])=>'<article class="note"><h3>'+esc(id)+' · '+esc(title)+'</h3><p>'+esc(explain)+'</p>'+a(m+'/'+k+(j?'/'+(j+1):''),'查看对应图版')+'</article>').join('');
 all.push(article('review',hero('会审 / REVIEW','会议核对清单','按问题定位关联图版。')+checks()));
 for(const [id,title,explain,m,k,j] of facts)all.push(article('review/'+id,hero('会审核对 / '+id,title,explain)+a(m+'/'+k+(j?'/'+(j+1):''),'查看对应图版')+' · '+a('review','全部核对项')));
 all.push(article('versions',hero('版本 / EDITIONS','版本日志','未编号的历史发布以实际提交号标识。')+log));
 return '<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true"><defs>'+art+'</defs></svg><div class="shell paperShell"><aside class="rail paperRail">'+brand+'<div class="railgroup"><div class="zone">业务图谱 <span>ATLAS</span></div>'+nav.join('')+'</div><div class="rail-extra">'+a('integration','对接指南')+a('review','会议核对')+'</div><div class="rail-end"><a class="versionTrigger" href="#versions">v'+esc(version)+' · 版本日志</a></div></aside><main><div class="topline">架构文库 / 交易架构图册</div>'+all.join('')+first+'<footer>交易架构图册<span>TRANSACTION ATLAS</span></footer></main></div>';
}
