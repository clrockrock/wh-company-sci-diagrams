let renderedHash='',lastFolio='#orders/er',asText=false,indexBuilt=false,transition=0;
history.scrollRestoration='manual';
function asMode(text,move=false){
 asText=!!text;const alt=q('#alt'),view=q('#viewport');alt.hidden=!asText;view.hidden=asText;q('#plotMode').setAttribute('aria-pressed',String(!asText));q('#readText').setAttribute('aria-pressed',String(asText));
 q('.diagram-frame .swipe').hidden=asText;q('#legend').hidden=asText;q('.zoom').hidden=asText;q('#nodeNav').hidden=asText||route()[1]!=='er'||innerWidth>=851;q('#inspector').hidden=asText;
 if(!asText)zoom();if(move)(asText?q('#readText'):q('#plotMode')).focus({preventScroll:true});
}
function caseSet(){
 const [m,k,j]=route(),ids=new Set(reviewedLinks[[m,k,j].join('/')]||[]);
 for(const [id,, ,mm,kk,jj] of facts){if(mm===m&&kk===k&&jj===j)ids.add(id)}
 return facts.filter(c=>ids.has(c[0]));
}
function localItems(){fillGuideLinks();
 const items=caseSet(),sec=q('#localRefs');sec.hidden=!items.length;
 sec.querySelector('div').innerHTML=items.map(([id,t])=>'<a id="local-'+id+'" href="#review/'+id+'"><small>'+id+'</small>'+E(t)+'<span aria-hidden="true">↗</span></a>').join('');
 q('#dossierMeta').textContent=q('#breadcrumb').textContent.replace(' / ',' · ');const ret=q('#returnCase'),v=history.state?.fromCase;ret.hidden=!byId(v);if(!ret.hidden){ret.href='#review/'+v;ret.textContent='← 返回核对项 '+v+' · '+byId(v)[1]}
}
function buildIndex(){
 if(indexBuilt)return;indexBuilt=true;
 q('#reviewGroups').innerHTML=Object.entries(groupName).map(([k,v])=>'<a data-group="'+k+'" href="#review/'+k+'1">'+v+' <small>'+facts.filter(c=>c[0][0]===k).length+'</small></a>').join('');
 q('#reviewItems').innerHTML=Object.entries(groupName).map(([k,v])=>{const items=facts.filter(c=>c[0][0]===k);return '<section class="case-group" aria-labelledby="gs-'+k+'"><div class="group-head"><div><small>'+({O:'01 / ORDERS',P:'02 / PAYMENTS',M:'03 / MESSAGES'}[k])+'</small><h2 id="gs-'+k+'">'+v+'</h2></div><span>'+items.length+' 项</span></div><ol>'+items.map(([id,h,desc,m,k,j])=>'<li class="case-row" id="case-'+id+'" tabindex="-1"><span class="case-id">'+id+'</span><div><h3>'+E(h)+'</h3><p>'+E(desc)+'</p><small class="case-dest">'+E(ATLAS[m].nav+' · '+kindInfo[k][0]+' / '+(ATLAS[m][k][j].short||ATLAS[m][k][j].title))+'</small></div><a id="go-'+id+'" data-open-case="'+id+'" href="'+link(m,k,j)+'" aria-label="查看 '+id+' '+E(h)+' 对应图版">查看图版 <span aria-hidden="true">↗</span></a></li>').join('')+'</ol></section>'}).join('');
}
function indexNav(){
 q('#modules').innerHTML=mods.map((m,i)=>'<a class="navmod" href="'+link(m,'er',0)+'"><span class="mod-num">'+idx(i+1)+'</span><span class="mod-label">'+E(ATLAS[m].nav)+'<small>'+E(typ[m])+'</small></span><span class="mod-arrow"></span></a>').join('');
}
function selectShell(){
 const guide=isGuide();q('#guidePage').hidden=!guide;q('#nav-integration').removeAttribute('aria-current');
 if(guide){cur=null;document.body.dataset.space='guide';q('#reviewPage').hidden=true;q('#reader').hidden=true;q('.rail-extra').hidden=true;q('#nav-review').removeAttribute('aria-current');q('#nav-integration').setAttribute('aria-current','page');q('.skip').textContent='跳到对接指南';indexNav();showGuide();renderedHash=location.hash;return}
 const ix=isIndex();document.body.dataset.space=ix?'index':'folio';q('#reviewPage').hidden=!ix;q('#reader').hidden=ix;q('.rail-extra').hidden=ix;
 if(ix){cur=null;q('#nav-review').setAttribute('aria-current','page');q('.skip').textContent='跳到会议核对清单';buildIndex();indexNav();q('#breadcrumb').textContent='会审 / 核对清单';document.title='会议核对清单 · 交易架构图册';q('#live').textContent='全站会审清单，12个核对场景。';const id=linkId(location.hash.split('/')[1]);for(const li of document.querySelectorAll('.case-row'))li.classList.toggle('case-active',li.id==='case-'+id)}
 else{q('#nav-review').removeAttribute('aria-current');q('.skip').textContent='跳到当前图表';lastFolio=location.hash||'#orders/er';render();asMode(false);localItems()}
 renderedHash=location.hash;
}
function focusAt(el,spot='start'){
 if(!el||el.hidden)return;el.focus({preventScroll:true});el.scrollIntoView({block:spot,behavior:'instant'});
}
function snapshot(over={}){
 const st=(history.state&&history.state.atlasNav)?history.state:{};const active=document.activeElement;let target=active?.id?'#'+CSS.escape(active.id):'';if(!target&&active?.matches('[data-step]'))target='#graph [data-step="'+active.dataset.step+'"]';if(!target&&active?.matches('[data-node]'))target='#graph [data-node="'+active.dataset.node+'"]';
 return {...st,guideFilters:{...guideFilters},atlasNav:1,hash:location.hash,y:window.scrollY,focus:target,asText,zoom:typeof z==='number'?z:1,sel:typeof selection==='number'?selection:0,openRules:!!q('#folio-rules').open,...over}
}
function store(over={}){history.replaceState(snapshot(over),'',location.href)}
function restore(st){
 if(!st)return;
 if(isGuide()&&!guidePath()&&st.guideFilters){guideFilters={...st.guideFilters};showGuide()}
 if(!isGuide()&&!isIndex()){if(!st.asText&&Number.isInteger(st.sel)){let e=one('#graph [data-step="'+st.sel+'"]');if(!e&&innerWidth>=851)e=one('#graph [data-node="'+st.sel+'"]');if(e)e.dispatchEvent(new MouseEvent('click',{bubbles:true}))}asMode(!!st.asText);
 if(Number.isFinite(st.zoom)){z=st.zoom;zoom()}q('#folio-rules').open=!!st.openRules}
 const focus=possible(st.focus);if(focus&&focus.getClientRects().length)focus.focus({preventScroll:true});scrollTo({top:Number(st.y)||0,behavior:'instant'});
}
function land(opts={}){
 const tid=++transition;
 const apply=()=>{if(tid!==transition)return;
 if(opts.restore){if(Number.isFinite(opts.restore.y))restore(opts.restore);else if(opts.restore.fromCase)land({fromCase:opts.restore.fromCase});else scrollTo(0,0);return}
 if(isGuide()){if(!opts.initial){q('#guideTitle').focus({preventScroll:true});scrollTo({top:0,behavior:'instant'})}return}
 if(isIndex()){
   const id=linkId(location.hash.split('/')[1]),el=byId(id)?q('#case-'+id):q('#reviewTitle');
   if(byId(id)){focusAt(el,'center')}else if(!opts.initial){q('#reviewTitle').focus({preventScroll:true});scrollTo({top:0,behavior:'instant'})}return;
 }
 if(opts.fromCase||opts.target==='figure'){
  let to=q('#current-figure');if(opts.fromCase==='P1'){const el=q('#graph [data-step="3"]');if(el){el.dispatchEvent(new MouseEvent('click',{bubbles:true}));to=q('#graph [data-step="3"]')||to}}to.focus({preventScroll:true});q('#current-figure').scrollIntoView({block:'start',behavior:'instant'});return;
 }
 if(!opts.initial){const el=opts.target==='scene'?q('#scene'):opts.target==='view'?q('#views [aria-current]'):opts.target==='module'?q('#modules [aria-current]'):q('#title');if(el)el.focus({preventScroll:true});scrollTo({top:0,behavior:'instant'})}
 };apply();requestAnimationFrame(apply);
}
function go(next,opts={}){
 if(!next.startsWith('#'))return;const from=isIndex(),old=location.hash,oldCase=opts.fromCase;const same=old===next;
 if(!same){
  store(oldCase?{focus:'#go-'+oldCase}:{});
  history.pushState({atlasNav:1,hash:next,fromFolio:opts.fromFolio||null,fromGuide:opts.fromGuide||null,returnGuide:opts.fromGuide?1:0,fromCase:oldCase||null,returnHash:oldCase&&from?old:null,returnUid:oldCase&&from?1:0},'',next);
 }
 selectShell();land(opts)
}
document.addEventListener('click',e=>{
 if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.button!==0)return;
 const a=e.target.closest('a[href^="#"]');if(!a)return;
 if(a.classList.contains('skip')){e.preventDefault();focusAt(isGuide()?q('#guideTitle'):isIndex()?q('#reviewTitle'):q('#current-figure'));return}
 const next=new URL(a.href).hash;if(!/^#(integration(?:\/|$)|review(?:\/|$)|orders\/|payments\/|messages\/)/.test(next))return;
 e.preventDefault();
 if((a.id==='back-to-folio'&&history.state?.fromFolio)||(a.id==='returnGuide'&&history.state?.returnGuide===1)||(a.id==='back-guide'&&history.state?.guideSource==='index')){store();history.back();return}
 if(a.id==='returnCase'&&history.state?.returnUid===1){store();history.back();return}
 const fromIdx=isGuide()&&!guidePath()&&next.startsWith('#integration/');let which=a.matches('.view')?'view':a.matches('.navmod')?'module':a.closest('#related')?'figure':'';
 go(next,{fromCase:a.dataset.openCase||null,fromFolio:a.closest('#localGuide')?location.hash||'#orders/er':null,fromGuide:a.dataset.fromGuide||null,target:which});if(fromIdx)store({guideSource:'index'})
});
q('#readText').onclick=()=>asMode(true,true);q('#plotMode').onclick=()=>asMode(false,true);
window.addEventListener('popstate',e=>{selectShell();land(e.state?.atlasNav?{restore:e.state}:{initial:false})});
window.addEventListener('hashchange',()=>{if(renderedHash===location.hash)return;selectShell();land({initial:false})});
window.addEventListener('resize',()=>{const v=innerWidth<851;if(v!==density){density=v;if(!isIndex()&&!isGuide()){const txt=asText;cur=null;render();asMode(txt);localItems()}}if(!isIndex()&&!isGuide())zoom()});
selectShell();if(history.state?.atlasNav&&history.state.hash===location.hash){land({restore:history.state})}else{history.replaceState({atlasNav:1,hash:location.hash},'',location.href);land({initial:true})}


let saveTimer=0;
function rememberEntry(){const path=location.hash;clearTimeout(saveTimer);saveTimer=setTimeout(()=>{if(renderedHash===path&&location.hash===path)store()},110)}
window.addEventListener('scroll',rememberEntry,{passive:true});document.addEventListener('focusin',rememberEntry);window.addEventListener('pagehide',()=>{if(location.hash===renderedHash)store()});

