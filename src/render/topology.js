const ink={dark:'#253145',line:'#8090a5',blue:'#294dc4',soft:'#eaf0ff',faint:'#d4dce5',bg:'#fdfdfb',body:'#4e5b70'};
const stroke=(d,c=ink.line,w=1.5,dash='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
const meta=(x,y,t,size=10,col=ink.body,anchor='middle')=>T(x,y,t,size,600,col,anchor,'svgmeta');
const titleAt=(x,y,t,size=14,w=600,col=ink.dark,anchor='middle')=>T(x,y,t,size,w,col,anchor);
function txtStack(x,y,msg,width,size=13,lead=19,col=ink.dark,weight=500,anchor='start'){return wrap(msg,width).map((s,i)=>titleAt(x,y+i*lead,s,size,weight,col,anchor)).join('')}
function pill(x,y,msg,opt={}){const sz=opt.sz||10,w=Array.from(msg).reduce((a,ch)=>a+(/[\u0080-\uffff]/.test(ch)?sz:sz*.59),0)+9;return R(x-w/2,y-9,w,15,opt.bg||ink.bg,'none',3)+meta(x,y+2,msg,sz,opt.fg||ink.body)}
const btn=(key,i,aria)=>'<g class="plotFocus" data-'+key+'="'+i+'" role="button" tabindex="0" aria-label="'+E(aria)+'">';
/* Hand-routed 6 small graphs; metadata is layout only, labels and cardinalities come unaltered from ATLAS. */
const GH=47,GW=85;
const erPosition={
 '交易订单与履约前凭据':{h:525, n:[[150,57],[150,257],[715,90],[715,257],[715,462]], e:[
  [[150,104],[150,210]], [[235,222],[355,222],[355,90],[630,90]], [[235,257],[630,257]],[[235,292],[355,292],[355,462],[630,462]],[[715,304],[715,415]]]},
 '同一培育事项下的两类订单':{h:350,n:[[150,175],[715,75],[715,275]],e:[[[235,153],[344,153],[344,75],[630,75]],[[235,197],[344,197],[344,275],[630,275]]]},
 '从支付尝试到正式核销':{h:352,n:[[150,270],[440,70],[715,270]],e:[[[150,223],[150,70],[355,70]],[[525,70],[715,70],[715,223]],[[235,249],[630,249]],[[235,291],[630,291]]]},
 '线下回单、凭证与银行实收':{h:411,n:[[150,62],[150,245],[715,117],[715,345]],e:[[[150,109],[150,198]],[[235,220],[344,220],[344,117],[630,117]],[[235,270],[344,270],[344,345],[630,345]]]},
 '异常核对与原始交易线索':{h:440,n:[[150,220],[715,66],[715,220],[715,374]],e:[[[235,185],[355,185],[355,66],[630,66]],[[235,220],[630,220]],[[235,255],[355,255],[355,374],[630,374]]]},
 '从订单事实到个人收件箱':{h:508,n:[[150,62],[150,253],[715,105],[715,253],[715,440]],e:[[[150,109],[150,206]],[[235,233],[355,233],[355,105],[630,105]],[[235,273],[420,273],[420,253],[630,253]],[[715,300],[715,393]]]}
};
function topology(s,hi){
 const g=erPosition[s.title],W=901,H=g.h, n=s.nodes, rootName=n[hi][0];let under='',over='',cards='';
 function cardinal(pts,at,msg,i,col){let pi=at?pts.length-1:0,A=pts[pi],B=pts[pi+(at?-1:1)],dx=Math.sign(B[0]-A[0]),dy=Math.sign(B[1]-A[1]);const x=A[0]+(dx?dx*11:-12),y=A[1]+(dx?-9:dy>0?22:-12),anc=dx>0?'start':'end';return '<text data-er-'+(at?'right':'left')+'="'+i+'" x="'+x+'" y="'+y+'" text-anchor="'+anc+'" class="svgmeta er-cardinality" fill="'+col+'">'+E(msg)+'</text>'}
 for(let i=0;i<s.rows.length;i++){
  const [a,l,r,u,end,virt]=s.rows[i],p=g.e[i],selected=a===rootName||end===rootName,col=selected?ink.blue:'#738299',d=p.map(([x,y],j)=>(j?'L':'M')+x+' '+y).join(' ');under+='<path data-er-edge="'+i+'" d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+(selected?1.8:1.3)+'" stroke-linejoin="round"'+(virt?' stroke-dasharray="5 5"':'')+'/>';
  under+=circle(...p[0],2.6,col)+circle(...p[p.length-1],2.6,col);
  let segs=p.slice(1).map((end,j)=>({a:p[j],b:end,len:Math.abs(end[0]-p[j][0])})).sort((a,b)=>b.len-a.len),ab=segs[0],vertical=!ab.len;
  let x=vertical?ab.a[0]+15:(ab.a[0]+ab.b[0])/2,y=vertical?(ab.a[1]+ab.b[1])/2+4:ab.a[1]-13;
  // In the short top horizontal legs of the three-way receipt, keep label apart from cardinal numerals.
  if(s.title==='从支付尝试到正式核销'&&i===0)x-=18;if(s.title==='从支付尝试到正式核销'&&i===1)x+=18;
  over+='<text data-er-label="'+i+'" class="svgtext er-verb" x="'+x+'" y="'+y+'" text-anchor="'+(vertical?'start':'middle')+'" fill="'+col+'"><tspan class="er-ordinal">'+idx(i+1)+' </tspan>'+E(r)+'</text>'+cardinal(p,false,l,i,col)+cardinal(p,true,u,i,col);
 }
 n.forEach(([name,f],i)=>{const [cx,cy]=g.n[i],xx=cx-GW,yy=cy-GH,on=hi===i;
 cards+=btn('node',i,'查看业务对象：'+name)+'<rect class="entity-card" x="'+xx+'" y="'+yy+'" width="'+(GW*2)+'" height="'+(GH*2)+'" rx="5" fill="'+(on?ink.soft:'#f1f3f0')+'" stroke="'+(on?ink.blue:'#c7cfd7')+'"/>'+(on?R(xx+1,yy+13,3,GH*2-26,ink.blue):'')+titleAt(xx+13,yy+28,name,16,650,on?ink.blue:ink.dark,'start')+titleAt(xx+13,yy+53,f[0],12,500,ink.body,'start')+titleAt(xx+13,yy+73,f[1],12,500,ink.body,'start')+'</g>'});
 return{w:W,h:H,body:R(0,0,W,H,ink.bg)+under+over+cards}
}

function smallTopology(s,hi){const rows=s.rows,n=s.nodes[hi],rel=rows.map((e,i)=>[e,i]).filter(([e])=>e[0]===n[0]||e[4]===n[0]),w=358,top=98,step=69,h=top+rel.length*step+9;let b=R(0,0,w,h,ink.bg)+R(13,10,w-26,65,ink.soft,'#afbfef',5)+titleAt(27,36,n[0],20,660,ink.blue,'start')+titleAt(27,58,n[1].join(' / '),12,530,ink.body,'start');if(rel.length)b+=stroke('M 30 75 V '+(top+step*(rel.length-1)+26),'#899bd1',1.5);
 rel.forEach(([[a,l,r,u,end,virt],i],j)=>{const forward=a===n[0],other=forward?end:a,v=top+j*step,to=s.nodes.findIndex(k=>k[0]===other);b+=stroke('M 30 '+(v+26)+' h 22',ink.blue,1.5,virt?'4 4':'')+btn('node',to,'查看关联对象：'+other)+R(53,v-8,w-69,59,'#f4f5f1','#d5d9ce',4)+titleAt(65,v+12,other,15,640,ink.dark,'start')+meta(w-26,v+12,idx(i+1),10,ink.blue,'end')+titleAt(65,v+34,r+'  ·  本端 '+(forward?l:u)+'  /  对端 '+(forward?u:l),12,510,ink.body,'start')+'</g>'});return {w,h,body:b}}
