const dark=false;
const outColors=false?{ink:'#e1e1d9',mid:'#abb1b0',line:'#9aa5a2',light:'#46504f',paper:'#222427',soft:'#382f29',hi:'#ffac75',hline:'#dd9b68',box:'#2b2e30'}:{ink:'#252e39',mid:'#536173',line:'#738193',light:'#cdd3dd',paper:'#fdfdfb',soft:'#e9edff',hi:'#2548c7',hline:'#284cd6',box:'#f2f3ef'};

const svgInk=(x,y,msg,size=14,wt=510,col=outColors.ink,anchor='middle',cls='svgtext')=>T(x,y,msg,size,wt,col,anchor,cls);
const gridLine=(x1,y1,x2,y2,col,wd=1,dash='')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+col+'" stroke-width="'+wd+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
const we=(s,max)=>wrap(s,max);
const typ={orders:'Orders',payments:'Payments',messages:'Messages'};
const shortHero={orders:{er:'订单关系',sequence:'订单建单',lanes:'结算与交接'},payments:{er:'实收与核销',sequence:'微信扫码支付',lanes:'扫码收款'},messages:{er:'消息与收件人',sequence:'到账消息分发',lanes:'从事件到收件箱'}};
function iconArt(which,x,y,col){let paths=[
'<circle cx="8" cy="5" r="2.8"/><path d="M3 14v-1a5 5 0 0 1 10 0v1"/>',
'<rect x="1.4" y="2.8" width="14" height="9.5" rx="1"/><path d="m5 14.5 7 0"/>',
'<path d="m2 4 6-3 6 3-6 3-6-3Zm0 4 6 3 6-3m-12 4 6 3 6-3"/>',
'<path d="M2 8h10m-3-3 3 3-3 3"/><rect x="1" y="2" width="14" height="12" rx="4"/>'];
return '<g transform="translate('+x+' '+y+')" fill="none" stroke="'+col+'" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">'+paths[which%4]+'</g>'}
function lightArt(){let s='<svg class="heroArtSvg" viewBox="0 0 365 156" aria-hidden="true" preserveAspectRatio="xMidYMid meet"><defs><pattern id="pt" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".64" fill="#91a1d6"/></pattern><clipPath id="plate"><rect x="0" y="0" width="365" height="156" rx="2"/></clipPath></defs><g clip-path="url(#plate)"><rect width="365" height="156" rx="2" fill="#dfe6fd"/><rect width="365" height="156" fill="url(#pt)" opacity=".65"/>';
 const p=(u,v)=>{const x=42+u*2.03+v*1.28; const y=103-u*.18+v*.48-31*Math.sin((u+v*.46)*.040)-12*Math.sin(v*.075+u*.036);return [x,y]};
 const point=(a)=>a.map(n=>n.toFixed(1)).join(',');let vs=35,us=95;
 for(let v=0;v<vs;v+=2){let a=[],b=[];for(let u=0;u<=us;u+=2.5){a.push(p(u,v));b.push(p(u,v+1.75))}const darkv=(v%8)===0?'#1635b8':'#3c5cd9';s+='<path d="M'+a.map(point).join(' L')+' L'+b.reverse().map(point).join(' L')+'Z" fill="'+darkv+'" stroke="#f1f4ff" stroke-width=".52"/>'}
 s+='<path d="M18 19h11m-5.5-5.5v11m310 102h12m-6-6v12" stroke="#6a7dab" fill="none"/><path d="M249 75h39l11-12h43" fill="none" stroke="#6980bc"/><circle cx="249" cy="75" r="3.4" fill="#ed6950"/><text x="295" y="58" font-size="7.7" font-family="monospace" fill="#324987">SIGNAL / 04</text><text x="12" y="143" font-size="9" font-family="monospace" letter-spacing="1.1" fill="#273c7a">TRANSMISSION STUDY</text><text x="350" y="143" font-size="9" font-family="monospace" text-anchor="end" fill="#273c7a">02 / III</text></g></svg>';return s}
