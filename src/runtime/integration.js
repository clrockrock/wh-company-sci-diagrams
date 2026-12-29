const gJourneys=[
 ['线上扫码','企业前端',['enterprise-orders','enterprise-detail','payment-current','payment-start','payment-refresh'],['从列表取号','确认订单','恢复当前动作','允许时发起','按原尝试刷新']],
 ['银行转账回单','企业与运营财务',['offline-stage','offline-submit','ops-receipt-queue','ops-receipt-review'],['暂存凭证','提交回单','领取待核回单','核对结果']],
 ['取得电子票件','企业与运营财务',['enterprise-invoice-apply','finance-invoice-stage','finance-invoice-bind','enterprise-invoice-download'],['申请发票','暂存已开票件','绑定有效票件','授权下载']],
 ['到账后分别交接','两个目的地 / 独立确认',['product-paid-event','delivery-and-recovery','inbox-audience'],['识别到账事件','说明双目标独立投递','核对站内收件对象']]
];
function journeyLinks(ids,labels,at=''){const parallel=ids.includes('product-paid-event');return ids.map((id,i)=>guideMap[id]?(i?(parallel?'<span aria-hidden="true">·</span> ':'<span aria-hidden="true">›</span> '):'')+(at===id?'<b aria-current="step">'+E(labels[i])+'</b>':'<a href="#integration/'+E(id)+'">'+E(labels[i])+'</a>'):'').join(' ')}
function journeysIndex(){return '<details class="gJourneys"><summary>按业务顺序接入 <small>4 条常用路径</small></summary><p>前两列说明办理场景与参与角色；最后一列可直达对应契约。商品与站内分别确认与重试；一项成功不要求另一项先成功，并不表示同时发送。</p><div>'+gJourneys.map(([name,role,ids,labels])=>'<section><strong>'+name+'</strong><small>'+role+'</small><nav aria-label="'+name+'的任务">'+journeyLinks(ids,labels)+'</nav></section>').join('')+'</div></details>'}
function journeyStep(id){const j=gJourneys.find(t=>t[2].includes(id));return j?'<nav class="gStep" aria-label="关联办理顺序"><strong>'+E(j[0])+'</strong><div>'+journeyLinks(j[2],j[3],id)+'</div></nav>':''}


const isGuide=()=>/^#integration(?:\/|$)/.test(location.hash), guidePath=()=>location.hash.split('/')[1]||'';
const guideTasks=GUIDES,guideMap=Object.fromEntries(guideTasks.map(t=>[t.id,t]));
const guideModule={orders:'订单与开票',payments:'统一支付',messages:'消息与交接'};
let guideFilters={module:'',role:'',query:''},guideCopy=new Map();
const canonGuideLink=h=>String(h||'').replace(/\/1$/,'');
const guideRoles=t=>{const s=t.role;let r=[];if(/企业/.test(s))r.push('企业前端');if(/运营|财务/.test(s))r.push('运营财务前端');if(/上游/.test(s))r.push('业务上游服务');if(/商品接收/.test(s))r.push('商品接收方');if(/微信支付渠道/.test(s))r.push('微信支付渠道');return r.length?r:[s]};
const relatedGuides=(key=link(...route()))=>guideTasks.filter(t=>t.links?.some(h=>canonGuideLink(h)===key));
function fillGuideLinks(){
 const section=q('#localGuide'),tasks=relatedGuides();section.hidden=!tasks.length;section.querySelector('div').innerHTML=tasks.map(t=>'<a id="folio-guide-'+E(t.id)+'" href="#integration/'+E(t.id)+'">'+E(t.title)+' <span aria-hidden="true">↗</span></a>').join('');
 const prev=history.state?.fromGuide,ret=q('#returnGuide');ret.hidden=!guideMap[prev];if(!ret.hidden){ret.href='#integration/'+prev;ret.textContent='← 返回对接任务：'+guideMap[prev].title}
}
function gTable(rows){if(!rows?.length)return '';return '<dl class="fields">'+rows.map(r=>'<div><dt><code>'+E(r[0])+'</code></dt><dd><span>'+E(r[1])+'</span><p>'+E(r[2])+'</p></dd></div>').join('')+'</dl>'}
function gNotes(rows){return '<dl class="guideNotes">'+(rows||[]).map(r=>'<div><dt>'+E(r[0])+'</dt><dd>'+E(r[1])+'</dd></div>').join('')+'</dl>'}
function gLists(){const uniq=[...new Set(guideTasks.flatMap(t=>guideRoles(t)))];return '<section class="guideFilters" aria-label="筛选对接任务"><label>业务模块<select id="g-module"><option value="">全部模块</option>'+Object.entries(guideModule).map(([k,s])=>'<option value="'+k+'">'+s+'</option>').join('')+'</select></label><label>调用角色<select id="g-role"><option value="">全部角色</option>'+uniq.map(r=>'<option>'+E(r)+'</option>').join('')+'</select></label><label>查找任务<input id="g-query" type="search" placeholder="如：扫码、订单号" autocomplete="off"></label></section><div id="guideResults" aria-live="polite"></div>'}
function guideResultsHTML(arr){return '<p class="resultTotal">显示 '+arr.length+' / '+guideTasks.length+' 项对接任务</p>'+Object.keys(guideModule).map(m=>{let items=arr.filter(t=>t.module===m);return items.length?'<section class="gGroup"><h2>'+guideModule[m]+'</h2>'+items.map(t=>'<a id="task-'+E(t.id)+'" class="taskCard" href="#integration/'+E(t.id)+'"><span class="taskRole">'+E(t.role)+'</span><span><strong>'+E(t.title)+'</strong><small>'+E(t.summary)+'</small></span><b aria-hidden="true">→</b></a>').join('')+'</section>':''}).join('')+(!arr.length?'<p>没有匹配项。<button id="clearFilters">清空筛选</button></p>':'')}
function filterGuide(){
 const {module,role,query}=guideFilters;let terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);let arr=guideTasks.filter(t=>(!module||module===t.module)&&(!role||guideRoles(t).includes(role))&&terms.every(w=>[t.title,t.summary,t.role,t.path,t.method,t.id,...(t.request||[]).map(r=>r[0]),...(t.response||[]).map(r=>r[0])].join(' ').toLowerCase().includes(w)));
 q('#guideResults').innerHTML=guideResultsHTML(arr);
 if(q('#clearFilters'))q('#clearFilters').onclick=()=>{guideFilters={module:'',role:'',query:''};showGuide();q('#g-query').focus()};
}
function guideIndex(staticMode=false){return '<header class="reviewHero"><div class="eyebrow"><span class="tag-dot"></span> 开发手册 / INTEGRATION GUIDE</div><h1 id="guideTitle" tabindex="-1">对接指南</h1><p>按调用角色找到入口，核对字段与授权，再用样例验证成功和失败两条路径。</p></header><aside class="gBoundary"><strong>联调前先确认</strong><p>本页是公开的脱敏调用说明，不是可请求的 API 服务。示例标识不对应真实订单；环境入口、会话或服务授权须由项目负责人另行提供。仅做静态契约说明，不代表生产联调已经通过。</p></aside><nav class="gStep" aria-label="关键对接入口"><strong>先取得订单号，再恢复付款状态</strong><div><a href="#integration/trusted-checkout">新订单取号</a> · <a href="#integration/enterprise-orders">已有订单取号</a> · <a href="#integration/payment-current">恢复付款</a> · <a href="#integration/payment-overview">统一支付总览</a></div></nav>'+journeysIndex()+(staticMode?guideResultsHTML(guideTasks):gLists())}
function taskPage(t){
 function sec(title,html){return html?'<section class="gSec"><h2>'+title+'</h2>'+html+'</section>':''}
 let endpoint=t.path?'<div class="gEndpoint"><span>'+E(t.method==='EVENT'?'事件契约':t.method||'契约')+'</span><code>'+E(t.path)+'</code></div>':'';
 let samples=(t.samples||[]).map(([s,raw],i)=>{let code=typeof raw==='string'?raw:JSON.stringify(raw,null,2);guideCopy.set(i,code);return '<article class="sample"><header><h3>'+E(s)+'</h3><button type="button" class="copyCode" id="copy-'+i+'" data-copy="'+i+'">复制示例</button></header><pre tabindex="0"><code>'+E(code)+'</code></pre></article>'}).join('');
 let links=(t.links||[]).map(h=>{let [m,k,j]=h.slice(1).split('/'),v=ATLAS[m]?.[k]?.[(+j||1)-1];return v?'<a id="guide-fig-'+E(m+'-'+k+'-'+(j||'1'))+'" data-from-guide="'+E(t.id)+'" href="'+E(h)+'">'+E(v.short||v.title)+' <span aria-hidden="true">↗</span></a>':''}).join('');
 const src=history.state?.fromFolio,returnFolio=src&&/^#(?:orders|payments|messages)\//.test(src)?'<a class="guideBack back-to-folio" id="back-to-folio" href="'+E(src)+'">← 返回来源图版</a>':'';
 let intro=t.summary?'<p>'+E(t.summary)+'</p>':'';let dep=(t.guideLinks||[]).filter(id=>guideMap[id]).map(id=>'<a href="#integration/'+E(id)+'">'+E(guideMap[id].title)+' <span aria-hidden="true">↗</span></a>').join('');
 return returnFolio+'<a class="guideBack" id="back-guide" href="#integration">← 全部对接任务</a><header class="reviewHero taskHero"><div class="eyebrow">'+E(guideModule[t.module])+' / '+E(t.role)+'</div><h1 id="guideTitle" tabindex="-1">'+E(t.title)+'</h1>'+intro+endpoint+'</header>'+journeyStep(t.id)+
 (dep?sec('相关对接入口','<nav class="guideRelated">'+dep+'</nav>'):'')+(t.prerequisites?.length?sec('调用前',gNotes(t.prerequisites)):'')+sec('请求与输入',gTable(t.request))+sec('响应与输出',gTable(t.response))+sec('脱敏样例',samples)+(t.rules?.length?sec('办理条件与异常',gNotes(t.rules)):'')+(t.test?.length?sec('联调验收',gNotes(t.test)):'')+(links?sec('对应图版','<nav class="guideRelated">'+links+'</nav>'):'')
}
function showGuide(){
 const id=guidePath(),t=guideMap[id];guideCopy=new Map();
 if(id&&!t){q('#guidePage').innerHTML='<a class="guideBack" href="#integration">← 全部对接任务</a><h1 id="guideTitle" tabindex="-1">没有找到该对接任务</h1><p>请通过指南目录选择已有任务。</p>'}
 else q('#guidePage').innerHTML=t?taskPage(t):guideIndex();
 if(!id){for(let [sel,key] of [['#g-module','module'],['#g-role','role'],['#g-query','query']]){let el=q(sel);el.value=guideFilters[key];el.addEventListener(el.tagName==='SELECT'?'change':'input',()=>{guideFilters[key]=el.value;filterGuide()})}filterGuide()}
 q('#breadcrumb').textContent=t?'对接指南 / '+guideModule[t.module]:'开发 / 对接指南';document.title=(t?t.title:'对接指南')+' · 交易架构图册';
 for(const b of q('#guidePage').querySelectorAll('[data-copy]'))b.onclick=async()=>{let str=guideCopy.get(Number(b.dataset.copy));let ok=false;try{if(navigator.clipboard&&isSecureContext){await navigator.clipboard.writeText(str);ok=true}}catch(e){}
 if(!ok){let range=document.createRange();range.selectNodeContents(b.closest('.sample').querySelector('pre'));let sel=getSelection();sel.removeAllRanges();sel.addRange(range);try{ok=document.execCommand('copy')}catch(e){}}
 let label=ok?'已复制':'已选中，请手动复制';b.textContent=label;q('#live').textContent=label;setTimeout(()=>{if(b.isConnected)b.textContent='复制示例'},1700)};
 q('#live').textContent=t?'对接指南：'+t.title:'对接指南目录';}


