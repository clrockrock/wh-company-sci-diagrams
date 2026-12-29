const one=(e)=>document.querySelector(e),isIndex=()=>/^#review(?:\/(?:[OPM][1-5]))?\/?$/i.test(location.hash), linkId=string=>String(string||'').toUpperCase(), reviewedLinks={
 'orders/er/0':['O1','O3'],'orders/sequence/1':['O3'],'orders/sequence/3':['O3'],'orders/lanes/0':['O1','O2','P4'],
 'payments/er/0':['P2','P5'],'payments/er/1':['P3'],'payments/er/2':['P5'],'payments/sequence/2':['P2','P4'],'payments/sequence/3':['P3'],'payments/lanes/0':['P1','P2'],'payments/lanes/1':['P3'],
 'messages/er/0':['M1','M2','M4']};
const groupName={O:'订单',P:'支付',M:'消息'},byId=(id)=>facts.find(c=>c[0]===id),possible=(sl)=>{try{return sl?document.querySelector(sl):null}catch{return null}};

function caseSet(m,k,j){
 if(m===undefined)[m,k,j]=route();
 const ids=new Set(reviewedLinks[[m,k,j].join('/')]||[]);
 for(const [id,,,mm,kk,jj] of facts){if(mm===m&&kk===k&&jj===j)ids.add(id)}
 return facts.filter(c=>ids.has(c[0]));
}
