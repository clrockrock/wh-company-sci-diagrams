// One projection for the interactive reader and the static edition. The reader
// binds controls to these values; they are not stored as another set of prose.
function noteHTML(rows){return '<dl class="detailList">'+rows.map(([k,v])=>'<div><dt>'+E(k)+'</dt><dd>'+E(v)+'</dd></div>').join('')+'</dl>'}
function attrs(s,k){if(k==='er')return s.nodes.map(([n,f,t])=>[n,f.join('；')+'。'+t]);return s.review||[]}
const figureRuleTitle=k=>k==='er'?'字段与数量说明':'办理规则：条件、输入与输出';
const figureContext=(m,k,j,s)=>{
 let t=k==='er'?'点选实体查看业务关系；本页下方按数据库声明列出全部字段和物理外键。':k==='lanes'?'按编号追踪跨角色的交接，分支仅在条件成立时执行。':'实线发起，虚线返回。点选步骤查看交接双方。';
 if(Object.keys(s.bands||{}).length)t+=m==='messages'?(j===0?' 两个目标独立投递。':' 重投与特殊关闭不连续执行。'):' 四个办理结果互斥。';
 return t;
};
function figureChoices(s){return s.choices?'<ul>'+s.choices.map(([a,b,c])=>'<li><b>'+E(a)+'</b><div>'+E(b)+'<p>'+E(c)+'</p></div></li>').join('')+'</ul>':''}
function figureLinks(s){return (s.links||[]).map(([t,mm,kk,jj])=>'<a href="'+link(mm,kk,jj)+'">'+E(t)+'</a>').join('')}
function figureTranscript(s,k){const ds=k==='er'?s.rows.map(([a,l,r,u,b,virtual])=>a+'（'+l+'）— '+r+' — '+b+'（'+u+'），'+(virtual?'业务关系，无外键。':'有外键；可空性见两端数量。')):s.rows.map((r,i)=>k==='sequence'?(s.bands?.[i]?s.bands[i]+'：':'')+s.actors[r[0]]+' → '+s.actors[r[1]]+'：'+r[2]:s.actors[r[0]]+'：'+r[1]+(r[2]?'（承接第 '+r[2].map(x=>x+1).join('、')+' 步）':''));
return '<ol>'+ds.map(x=>'<li>'+E(x)+'</li>').join('')+'</ol>'}
function stepDetails(s,k,ch){
 let name,detail,tag,io;
 if(k==='er'){const n=s.nodes[ch];name=n[0];detail=n[2];tag='ENTITY';io=n[1].map((v,i)=>['关键信息 '+(i+1),v]);}
 else if(k==='sequence'){let [f,t,txt,kind]=s.rows[ch];name=txt;tag=kind==='return'?'RETURN / 返回':'ACTION / 处理';detail=s.hints?.[ch]||(s.bands?.[ch]||'');io=[['发送方',s.actors[f]],['接收方',s.actors[t]]]}
 else{const [who,v,prev]=s.rows[ch];name=v;detail=prev?'只在相应条件满足时继续；与其他结果不一定前后相连。':'';io=[['负责方',s.actors[who]],['承接步骤',prev?prev.map(x=>idx(x+1)).join('、'):ch?idx(ch):'起点']];tag='HANDOFF / 职责'}
 return {name,detail,tag,io};
}
function inspectorHTML(s,k,ch){
 const {name,detail,tag,io}=stepDetails(s,k,ch);
 return '<div class="focusStep">'+idx(ch+1)+'</div><div class="focusTitle">'+E(name)+'</div>'+(detail?'<p class="focusBody">'+E(detail)+'</p>':'')+'<span class="focusTag">'+E(tag)+'</span>'+io.map(([a,b])=>'<span class="focusLabel">'+E(a)+'</span><span class="focusVal">'+E(b)+'</span>').join('');
}
function figureNotes(s){return (s.notes||[]).map(([a,b])=>'<article class="note"><h3>'+E(a)+'</h3><p>'+E(b)+'</p></article>').join('')}
function figureHeading(m,k,j,s){const special=m==='payments'&&k==='sequence'&&j===0;return [special?'统一线上支付':s.short||s.title,special?'先恢复付款动作再决定是否发码；当前可用线上渠道为微信。':s.caption]}
