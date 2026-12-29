function er(s){let W=820,B='',h=42,dY=78;B+=T(40,26,'主体记录',13,650,'#59716d','start')+T(410,26,'业务关联',13,650,'#59716d')+T(780,26,'关联记录',13,650,'#59716d','end');
s.rows.forEach(([a,n,rel,m,b,alt],i)=>{let y=h+i*dY,yc=y+28;B+=R(18,y-4,784,66,i%2?'#f5f8f6':'#fafcfb','none',4)+R(30,y+4,208,46,'#e8f5ed','#afcdbd',4)+R(582,y+4,208,46,'#f1f5f4','#c5d2ce',4);
B+=lines(134,yc,a,12,16,650,'#183d33')+lines(686,yc,b,12,16,650);
B+=P('M 238 '+(yc+1)+' H 582','#66867a',!!alt)+circle(239,yc+1,3,'#66867a')+circle(581,yc+1,3,'#66867a');
B+=R(256,yc-13,57,27,'#fff','#d4dfd8',12)+T(284.5,yc+5,n,13,700,'#31594b','middle','svgmeta')+R(508,yc-13,58,27,'#fff','#d4dfd8',12)+T(537,yc+5,m,13,700,'#31594b','middle','svgmeta')+R(324,yc-18,172,37,i%2?'#f5f8f6':'#fafcfb')+lines(410,yc,rel,10,14,550);});
return {w:W,h:h+s.rows.length*dY+3,body:B,desc:s.rows.map(([a,n,r,m,b])=>a+'('+n+')，'+r+'，'+b+'('+m+')。')}}
function sequence(s){let W=Math.max(822,s.actors.length*164),gap=(W-120)/(s.actors.length-1),X=s.actors.map((_,i)=>60+gap*i);
X=X.map(x=>Math.max(88,Math.min(W-88,x)));let B='',y0=100,step=61,H=y0+(s.rows.length-1)*step+47;
s.actors.forEach((a,i)=>{const x=X[i];B+=P('M '+x+' 60 V '+(H-20),'#aabdb5',true)+R(x-72,19,144,42,i===0?'#dff2e6':'#eef4f0','#bed1c5',4)+lines(x,40,a,10,15,650)});
s.rows.forEach(([f,t,msg,style],i)=>{const y=y0+i*step,x1=X[f],x2=X[t],d=Math.sign(x2-x1),mid=f===t?x1:(x1+x2)/2;
const lineno=idx(i+1);B+=T(14,y+6,lineno,11,600,'#6e827a','start','svgmeta');
if(f===t){const right=x1<W/2;const delta=right?55:-55;B+=P('M '+x1+' '+(y-5)+' h '+delta+' v 17 H '+x1,'#54786a',false,true);const c=Math.min(W-117,Math.max(117,x1+(right?104:-104)));B+=R(c-104,y-30,208,23,'#ffffff')+lines(c,y-18,msg,16,13,600)}
else{B+=P('M '+(x1+d*4)+' '+y+' H '+(x2-d*4),'#54786a',style==='return',true)+circle(x1,y,3,'#6a8b7b');
const mw=Math.min(322,Math.max(172,Math.abs(x2-x1)-12)),max=Math.floor(mw/14),n=wrap(msg,max).length,cy=y-(n===1?13:21);B+=R(mid-mw/2,cy-n*8-1,mw,n*16+3,'#fff')+lines(mid,cy,msg,max,13,550,'#27463c',16)}
});return {w:W,h:H,body:B,desc:s.rows.map(([f,t,v])=>s.actors[f]+' → '+s.actors[t]+'：'+v)}}
function lanes(s){let W=Math.max(840,s.actors.length*165),margin=38,col=(W-margin-20)/s.actors.length,X=s.actors.map((_,i)=>margin+col*(i+.5)),y0=98,step=72,H=y0+(s.rows.length-1)*step+52,B='';
s.actors.forEach((a,i)=>{B+=R(margin+i*col,18,col-2,H-38,i%2?'#f7f9f6':'#f1f6f1')+R(margin+i*col,18,col-2,44,i%2?'#e8eee8':'#dcece1')+lines(X[i],39,a,10,15,650)});
let nodes='';
s.rows.forEach(([who,v,pred,lab],i)=>{const y=y0+i*step,xx=X[who],w=col-20,h=46;let prev=Array.isArray(pred)?pred:pred==null?(i?[i-1]:[]):[pred];
prev.forEach(pi=>{const px=X[s.rows[pi][0]],py=y0+pi*step;const ymid=y-step/2;if(px===xx){B+=P('M '+px+' '+(py+h/2)+' V '+(y-h/2-3),'#5b7969',lab==='条件',true)}
else{B+=P('M '+px+' '+(py+h/2)+' V '+ymid+' H '+xx+' V '+(y-h/2-3),'#5b7969',lab==='条件',true)}});
nodes+=R(xx-w/2,y-h/2,w,h,i===0?'#d6eede':'#ffffff','#aac1b1',5)+lines(xx,y,v,Math.max(7,Math.floor(w/15)),14,580,'#234538',17)+T(8,y+5,idx(i+1),11,650,'#74877b','start','svgmeta');
});return {w:W,h:H,body:B+nodes,desc:s.rows.map(([p,t])=>s.actors[p]+'：'+t)}}
function legend(k){const m=k==='er'?[['记录关联',false],['业务分组或匹配',true]]:k==='sequence'?[['发起或处理',false],['返回结果',true]]:[['责任交接',false]];return m.map(([v,d])=>'<span><i aria-hidden="true" class="swatch '+(d?'dash':'')+'"></i>'+v+'</span>').join('')}
