// Shared by the browser and the static edition. Only declared physical foreign keys are edges.
function schemaSpread(key) {
 const tables=SCHEMA.tables, names=SCHEMA.spreads[key];
 if (!names) return '';
 const h=E;
 // Display each outgoing edge once on the spread that owns the child.
 const relations=names.flatMap(child=>Object.entries(tables[child].references).map(([fk,ref])=>{
   const t=tables[child],f=t.fields.find(v=>v.name===fk);
   const unique=[t.pk,...Object.values(t.unique)].some(x=>x.length===1&&x[0]===fk);
   return '<li><span><b>'+h(tables[ref.table].label)+'</b><small>'+h(ref.table+'.'+ref.column)+'</small></span><span class="rel-wire"><i>'+(/NOT NULL/.test(f.declaration)?'1':'0..1')+'</i><em></em><i>'+(unique?'0..1':'0..N')+'</i></span><span><b>'+h(t.label)+'</b><small>'+h(child+'.'+fk)+'</small></span></li>';
 })).join('');
 const boxes=names.map(n=>{
  const t=tables[n], rows=t.fields.map(f=>{
   const fk=t.references[f.name];
   const inKeys=o=>Object.entries(o).filter(([,keys])=>keys.includes(f.name)).map(([kn])=>kn);
   const flags=[t.pk.includes(f.name)?'PK':'',fk?'FK':'',inKeys(t.unique).length?'UK':'',inKeys(t.indexes).length?'IX':''].filter(Boolean);
   return '<tr data-column="'+h(n+'.'+f.name)+'"><th scope="row"><code>'+h(f.name)+'</code><small>'+h(f.label)+'</small></th><td><code>'+h(f.declaration)+'</code></td><td>'+flags.join(' · ')+(fk?'<small>→ '+h(fk.table+'.'+fk.column)+'</small>':'')+'</td></tr>';
  }).join('');
  const indices=[['PK',{'PRIMARY':t.pk}],['UK',t.unique],['IX',t.indexes]].flatMap(([k,o])=>Object.entries(o).map(([n,cols])=>'<li><small>'+k+'</small> <code>'+h(n)+' ('+cols.map(h).join(', ')+')</code></li>')).join('');
  return '<article class="schema-card"><header><h3>'+h(t.label)+'</h3><code>'+h(n)+'</code><small>'+t.fields.length+' 字段</small></header><table><thead><tr><th>字段 / 含义</th><th>类型与约束</th><th>键 / 引用</th></tr></thead><tbody>'+rows+'</tbody></table><details><summary>键与索引</summary><ul>'+indices+'</ul></details></article>';
 }).join('');
 return '<section class="physical"><header class="dossier-heading"><div><small>PHYSICAL MODEL</small><h2>物理关系与全字段</h2></div></header><p>实体字段按数据库声明顺序展示。只将实际外键连线；同组培育、业务对象编号等逻辑联系见上方的业务关系图。</p>'+(relations?'<ul class="relation-map" aria-label="物理外键；两端数字为基数">'+relations+'</ul>':'<p>本页表没有已声明的物理外键。</p>')+boxes+'</section>';
}
