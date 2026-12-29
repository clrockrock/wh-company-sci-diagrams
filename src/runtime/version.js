const releaseDialog=q('#version-dialog'),releaseButton=q('#release-trigger');
if(typeof releaseDialog.showModal==='function'){
 releaseButton.addEventListener('click',e=>{e.preventDefault();releaseDialog.showModal();q('#version-dismiss').focus()});
 q('#version-dismiss').addEventListener('click',()=>releaseDialog.close());
 releaseDialog.addEventListener('close',()=>releaseButton.focus());
 releaseDialog.addEventListener('click',e=>{if(e.target!==releaseDialog)return;const r=releaseDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)releaseDialog.close()});
}else{
 // Older browsers without dialog keep the readable local version-log anchor.
 releaseButton.addEventListener('click',()=>document.documentElement.classList.remove('atlas-ready'));
}
document.documentElement.classList.add('atlas-ready');
if(!isIndex()&&!isGuide())zoom();
