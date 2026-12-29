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
    const complete=k==='er'?'<details class="paperComplete"><summary>查看完整关系图</summary><div class="paperPlate" tabindex="0" aria-label="完整实体关系图，可横向滚动">'+draw(false)+'</div></details>':'';
    const plots='<div class="paperPlate paperWide">'+wide+'</div><div class="paperPlate paperCompact">'+compact+'</div>'+complete;
    ctx.sceneModule=m;ctx.sceneIndex=i;
    const [title,caption]=evalIn('figureHeading(sceneModule,sk,sceneIndex,scene)');
    const tabs=Object.entries(forms).map(([kk,l])=>a(m+'/'+kk,l)).join(' · ');
    const labels=k==='er'?'实体释义':'步骤与职责说明';
    const observations=Array.from({length:k==='er'?s.nodes.length:s.rows.length},(_,n)=>{
     ctx.focusN=n;return '<article class="paperObservation" data-observation="'+n+'">'+evalIn('inspectorHTML(scene,sk,focusN)')+'</article>';
    }).join('');
    ctx.focusN=focus;
    const ruleBody=evalIn('noteHTML(attrs(scene,sk))');
    const choices=evalIn('figureChoices(scene)');
    const crossLinks=evalIn('figureLinks(scene)');
    const interfaces=evalIn("relatedGuides('#'+namekey)").map(t=>a('integration/'+t.id,t.title)).join('');
    const caseLinks=evalIn('caseSet(sceneModule,sk,sceneIndex)').map(([id,t])=>a('review/'+id,id+' · '+t)).join('');
    const refs=(title,cls,body)=>body?'<section class="localRefs '+cls+'"><h3>'+esc(title)+'</h3><div>'+body+'</div></section>':'';
    const legend=k==='er'?'实线：有外键约束 · 虚线：业务关联':k==='lanes'?'实线：职责交接 · 虚线：按条件流转':'实线：发起或处理 · 虚线：返回结果';
    const ctxText=evalIn('figureContext(sceneModule,sk,sceneIndex,scene)').replace('点选实体查看业务关系','查看实体释义可了解业务关系').replace('点选步骤查看交接双方','步骤与职责说明列出交接双方');
    const dossier='<section class="figure-dossier"><div class="dossier-heading"><div><small>FIELD GUIDE</small><h2>图版说明</h2></div></div><section class="notes"><h3>读图要点</h3>'+evalIn('figureNotes(scene)')+'</section><details class="paperRules" open><summary>'+esc(evalIn('figureRuleTitle(sk)'))+'</summary><div class="paperRuleBody">'+ruleBody+'</div>'+(choices?'<section class="paperChoices"><h4>判定条件与处理结果</h4>'+choices+'</section>':'')+(crossLinks?'<nav class="paperRelated" aria-label="关联图版">'+crossLinks+'</nav>':'')+'</details><details class="paperObservations"><summary>'+labels+' · '+(k==='er'?s.nodes.length:s.rows.length)+' 项</summary>'+observations+'</details>'+refs('对接此流程','paperInterfaces',interfaces)+refs('本图核对点','paperChecks',caseLinks)+'</section>';
    const body=hero(d.nav+' / '+label,title,caption)+'<nav class="workbar">'+tabs+'</nav><div class="workarea"><section class="figure"><div class="figure-toolbar">'+esc(s.title)+'</div><p class="paperContext">'+esc(legend)+'<br>'+esc(ctxText)+'</p>'+plots+'<details class="paperText"><summary>图版文字</summary>'+evalIn('figureTranscript(scene,sk)')+'</details>'+dossier+evalIn('schemaSpread(namekey)')+'</section><aside class="inspector"><div class="insph">读图注释 <i>FIELD NOTE</i></div>'+evalIn('inspectorHTML(scene,sk,focusN)')+'</aside></div>';
    const alias=i===0?'<span class="paperAlias" id="'+esc(key+"/1")+"\" aria-hidden=\"true\"></span>":'';
    const page=alias+article(key,body);if(key==='orders/er')first=page;else all.push(page);
   }
  }nav.push('<details><summary>'+esc(d.nav)+'</summary>'+links.join('')+'</details>');
 }
 for(const t of guides){ctx.t=t;const content=evalIn('taskPage(t)').replace(/<button[^>]*class="copyCode"[^>]*>.*?<\/button>/gs,'').replace(/ id="[^"]*"/g,'');all.push(article('integration/'+t.id,content))}
 all.push(article('integration',evalIn('guideIndex(true)').replace(/ id="[^"]*"/g,'')));
 const facts=evalIn('facts');const checks=()=>facts.map(([id,title,explain,m,k,j])=>'<article class="note"><h3>'+esc(id)+' · '+esc(title)+'</h3><p>'+esc(explain)+'</p>'+a(m+'/'+k+(j?'/'+(j+1):''),'查看对应图版')+'</article>').join('');
 all.push(article('review',hero('会审 / REVIEW','会议核对清单','从核对点进入对应图版；这里列的是会议要确认的预期行为，不代表生产验收已通过。')+checks()));
 for(const [id,title,explain,m,k,j] of facts)all.push(article('review/'+id,hero('会审核对 / '+id,title,explain)+a(m+'/'+k+(j?'/'+(j+1):''),'查看对应图版')+' · '+a('review','全部核对项')));
 const reading=read('src/document.html').match(/<dialog id="dlg">.*?<\/h2>(.*?)<\/dialog>/s)[1]
   .replace('手机实体图默认只展开当前实体的关联，可切换聚焦对象。','手机实体图默认展开当前实体关联，可在下方查看所有实体释义与关系。')
   .replace('场景选择器可查看其他流程；','左侧场景目录可查看其他流程；').replace('键盘可用 Tab 导航、回车选择，浏览器可直接打印。','键盘可用 Tab 导航、回车打开链接，浏览器可直接打印。');
 all.push(article('reading',hero('阅读指南 / READING GUIDE','阅读指南','图版阅读方式')+'<section class="paperReading">'+reading+'</section>'));
 all.push(article('versions',hero('版本 / EDITIONS','版本日志','未编号的历史发布以实际提交号标识。')+log));
 return '<svg style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true"><defs>'+art+'</defs></svg><div class="shell paperShell"><aside class="rail paperRail">'+brand+'<div class="railgroup"><div class="zone">业务图谱 <span>ATLAS</span></div>'+nav.join('')+'</div><div class="rail-extra">'+a('integration','对接指南')+a('review','会议核对')+a('reading','阅读指南')+'</div><div class="rail-end"><a class="versionTrigger" href="#versions">v'+esc(version)+' · 版本日志</a></div></aside><main><div class="topline">架构文库 / 交易架构图册</div>'+all.join('')+first+'<footer>交易架构图册<span>TRANSACTION ATLAS</span></footer></main></div>';
}
