'use strict';
const q=s=>document.querySelector(s),E=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mods=Object.keys(ATLAS),kinds=['er','sequence','lanes'],kindInfo={er:['实体关系图','ER'],sequence:['时序图','SEQUENCE'],lanes:['泳道图','SWIMLANE']};
const glyph={er:'<rect x="2" y="3" width="7" height="6" rx="1"/><rect x="15" y="14" width="7" height="6" rx="1"/><path d="M5.5 9v8h9.5"/>',sequence:'<path d="M5 3v17M19 3v17M5 8h13l-3-3m4 9H6l3 3"/>',lanes:'<rect x="2" y="3" width="20" height="17" rx="2"/><path d="M9 3v17m6-17v17M2 8h20"/>'};
const brief=s=>s==null?'':String(s);let cur=null,z=1;
const link=(m,k,j)=>'#'+m+'/'+k+(j>0?'/'+(j+1):'');
const idx=x=>String(x).padStart(2,'0');
function route(){let [m,k,j]=location.hash.slice(1).split('/');if(!mods.includes(m))m='orders';if(!kinds.includes(k))k='er';j=Number(j||1)-1;if(!Number.isInteger(j)||j<0||j>=ATLAS[m][k].length)j=0;return [m,k,j]}
const T=(x,y,msg,size=15,weight=500,col='#263f43',anchor='middle',cls='svgtext')=>'<text class="'+cls+'" x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'" font-weight="'+weight+'" fill="'+col+'">'+E(msg)+'</text>';
const R=(x,y,w,h,fill,stroke='none',r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'"/>';
const P=(p,s='#708c82',dash=false,end=false)=>'<path d="'+p+'" fill="none" stroke="'+s+'" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"'+(dash?' stroke-dasharray="5 5"':'')+(end?' marker-end="url(#arrow)"':'')+'/>';
const circle=(x,y,r,fc)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fc+'"/>';
const wrap=(s,max)=>{const a=[];let t='',n=0;for(const ch of String(s)){const v=/[\x00-\x7f]/.test(ch)?0.54:1;if(n+v>max&&t){a.push(t);t='';n=0}t+=ch;n+=v}if(t)a.push(t);return a};
const lines=(x,cy,s,max,sz=14,wt=500,col='#263f43',hi=20)=>{const a=wrap(s,max);const y=cy-(a.length-1)*hi/2+sz*.33;return a.map((v,i)=>T(x,y+i*hi,v,sz,wt,col)).join('')};
const marker='<defs><marker id="arrow" viewBox="0 0 10 10" refX="8.0" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1 8 5 1 9" fill="none" stroke="#486a5f" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>';
function svgWrap(w,h,title,desc,b){return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="svgTitle svgDesc" viewBox="0 0 '+w+' '+h+'"><title id="svgTitle">'+E(title)+'</title><desc id="svgDesc">'+E(desc)+'</desc>'+marker+R(0,0,w,h,'#ffffff')+b+'</svg>'}
