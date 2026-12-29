function sceneSeq(s){const C=outColors,W=dark?900:908,n=s.actors.length,H=76+s.rows.length*(dark?43:45)+5,step=dark?43:45,top=75,left=dark?252:80,right=dark?58:80,X=Array.from({length:n},(_,i)=>left+(W-left-right)*i/(n-1));let base=R(0,0,W,H,C.paper),head='',rows='',fg='';const lineN=chosen;
 if(dark){base+=R(0,0,202,H,'#242629')+gridLine(204,0,204,H,'#454849')+svgInk(15,34,'EVENT LOG',10,500,'#a1a59f','start','svgmeta')}
 s.actors.forEach((a,i)=>{let tx=X[i],w=dark?110:143;head+=gridLine(tx,53,tx,H-12,C.light,1,'3 5');head+=R(tx-w/2,13,w,35,dark?'#2d3032':C.box,dark?'#414648':'#d5dadb',dark?5:3);head+=iconArt(i,tx-w/2+9,23,dark?'#c4c6bb':'#707d84')+svgInk(tx+9,35,a,dark?11.4:13,600,C.ink)});
 s.rows.forEach(([f,t,msg,sty],i)=>{const y=top+i*step,x=X[f],xx=X[t],on=i===lineN,col=on?C.hline:C.line,txt=on?C.hi:C.ink;let row='<g class="stepHit" data-step="'+i+'" tabindex="0" role="button" aria-label="'+E('查看第'+(i+1)+'步：'+msg)+'"><rect class="hit-bg" x="1" y="'+(y-20)+'" width="'+(W-2)+'" height="'+(step-2)+'" fill="'+(on?C.soft:'transparent')+'"/>';if(on)row+=R(1,y-20,3,step-2,C.hline);
 row+=svgInk(12,y+4,idx(i+1),10,600,on?C.hi:C.mid,'start','svgmeta');if(dark){row+=lines(112,y,msg,15,13,on?650:500,txt,14)}
 const sign=Math.sign(xx-x),wy=dark?y:y+9; if(x!==xx){const end=xx-sign*4;row+=gridLine(x+3*sign,wy,end,wy,col,on?1.8:1.1,sty==='return'?'5 4':'')+'<path d="M '+(end-5*sign)+' '+(wy-3.3)+' L '+end+' '+wy+' L '+(end-5*sign)+' '+(wy+3.3)+'" fill="none" stroke="'+col+'" stroke-width="1.45"/>'+circle(x,wy,on?3.4:2.3,col);
 }else{const dir=x>W*.72?-1:1;row+='<path d="M'+x+' '+(wy-6)+' h '+(27*dir)+' v 12 h '+(-27*dir)+' l '+(4*dir)+' -3" fill="none" stroke="'+col+'" stroke-width="1.45"/>'}
 if(!dark){const lx=f===t?Math.min(W-132,Math.max(132,x+(x>W*.7?-73:73))):(x+xx)/2,avail=f===t?234:Math.min(330,Math.max(165,Math.abs(xx-x)-10));const max=Math.max(11,Math.floor(avail/13));row+=lines(lx,y-(wrap(msg,max).length>1?7:6),msg,max,13.3,on?660:510,txt,14)}
 row+='</g>';rows+=row});
 /* Lifelines are drawn separately, not through interaction labels or result bands. */
 let grid='';for(let i=0;i<s.rows.length;i++){const y=top+i*step;for(const x of X)grid+=gridLine(x,y-18,x,y-11,C.light,.8,'2 3')+gridLine(x,y+13,x,y+20,C.light,.8,'2 3')};
return {w:W,h:H,body:base+head+rows+grid,desc:s.rows.map(([f,t,v])=>s.actors[f]+' → '+s.actors[t]+'：'+v)}}
