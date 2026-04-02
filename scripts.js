let transactions = [];
let txType = 'income';
let txFilter = 'all';

// Seed data
transactions = [
  {desc:'Freelance Project',amount:2400,cat:'income',time:'9:00 AM · Mar 28'},
  {desc:'Monthly Salary',amount:3800,cat:'income',time:'8:00 AM · Mar 25'},
  {desc:'Grocery Shopping',amount:-120,cat:'food',time:'2:30 PM · Mar 24'},
  {desc:'Netflix Subscription',amount:-15,cat:'entertainment',time:'10:00 AM · Mar 23'},
  {desc:'Uber Ride',amount:-22,cat:'transport',time:'7:45 PM · Mar 22'},
  {desc:'Pharmacy',amount:-45,cat:'health',time:'3:00 PM · Mar 21'},
  {desc:'Restaurant Dinner',amount:-88,cat:'food',time:'8:00 PM · Mar 20'},
  {desc:'Consulting Fee',amount:900,cat:'income',time:'11:00 AM · Mar 18'},
  {desc:'Metro Card Top-up',amount:-50,cat:'transport',time:'9:00 AM · Mar 17'},
  {desc:'Spotify',amount:-10,cat:'entertainment',time:'10:00 AM · Mar 15'},
];

document.getElementById('current-date').textContent = new Date().toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});

function navigate(page) {
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  document.getElementById('page-'+page).classList.add('active');
  ['dashboard','transactions','history','profile','settings'].forEach((p,i)=>{
    if(p===page) document.querySelectorAll('.nav-item')[i].classList.add('active');
  });
  renderAll();
}

function fmt(n){return '$'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}

function tagHtml(cat){
  const m={income:'tag-income',food:'tag-food',transport:'tag-transport',health:'tag-health',entertainment:'tag-entertainment',other:'tag-other'};
  return `<span class="tag ${m[cat]||'tag-other'}">${cat}</span>`;
}

function txHtml(tx,i,showDel=true){
  const c=tx.amount>0;
  return `<div class="tx-item">
    <div class="tx-icon ${c?'credit':'debit'}">${c?'↑':'↓'}</div>
    <div class="tx-info">
      <div class="tx-desc">${tx.desc}${tagHtml(tx.cat)}</div>
      <div class="tx-time">${tx.time}</div>
    </div>
    <div class="tx-amount ${c?'credit':'debit'}">${c?'+':'−'}${fmt(tx.amount)}</div>
    ${showDel?`<button class="tx-delete" onclick="deleteTx(${i})"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 1l10 10M11 1L1 11"/></svg></button>`:''}
  </div>`;
}

function emptyHtml(){return`<div class="tx-empty"><div class="tx-empty-icon">◈</div><div>No transactions yet</div><div style="font-size:12px;margin-top:4px">Add your first entry above</div></div>`}

function getTotals(list){
  let inc=0,exp=0,ic=0,ec=0;
  list.forEach(t=>{if(t.amount>0){inc+=t.amount;ic++;}else{exp+=Math.abs(t.amount);ec++;}});
  return{inc,exp,ic,ec,net:inc-exp};
}

function renderDashboard(){
  const t=getTotals(transactions);
  document.getElementById('d-balance').textContent=(t.net>=0?'':'-')+fmt(t.net);
  document.getElementById('d-income').textContent=fmt(t.inc);
  document.getElementById('d-expenses').textContent=fmt(t.exp);
  document.getElementById('d-inc-count').textContent=t.ic+' transaction'+(t.ic!==1?'s':'');
  document.getElementById('d-exp-count').textContent=t.ec+' transaction'+(t.ec!==1?'s':'');
  document.getElementById('d-tx-count').textContent=transactions.length+' entr'+(transactions.length!==1?'ies':'y');
  const recent=transactions.slice().reverse().slice(0,5);
  document.getElementById('d-tx-list').innerHTML=recent.length?recent.map((tx,ri)=>txHtml(tx,transactions.length-1-ri)).join(''):emptyHtml();
}

function setFilter(f,btn){
  txFilter=f;
  document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  renderTxPage();
}

function renderTxPage(){
  const q=(document.getElementById('search-input').value||'').toLowerCase();
  let filtered=transactions.slice().reverse();
  if(txFilter==='income') filtered=filtered.filter(t=>t.amount>0);
  else if(txFilter==='expense') filtered=filtered.filter(t=>t.amount<0);
  else if(txFilter!=='all') filtered=filtered.filter(t=>t.cat===txFilter);
  if(q) filtered=filtered.filter(t=>t.desc.toLowerCase().includes(q));
  document.getElementById('tx-page-count').textContent=filtered.length+' entr'+(filtered.length!==1?'ies':'y');
  document.getElementById('tx-page-list').innerHTML=filtered.length?filtered.map(tx=>txHtml(tx,transactions.indexOf(tx))).join(''):emptyHtml();
}

function renderHistory(){
  const t=getTotals(transactions);
  document.getElementById('h-month-inc').textContent=fmt(t.inc);
  document.getElementById('h-month-exp').textContent=fmt(t.exp);
  document.getElementById('h-month-net').textContent=(t.net>=0?'':'-')+fmt(t.net);
  document.getElementById('h-total').textContent=transactions.length;

  const months=['Oct','Nov','Dec','Jan','Feb','Mar'];
  const fake=[{i:1200,e:800},{i:2100,e:1400},{i:1800,e:900},{i:2800,e:1600},{i:3200,e:2100},{i:t.inc||100,e:t.exp||50}];
  const mx=Math.max(...fake.map(d=>Math.max(d.i,d.e)),1);
  document.getElementById('h-chart').innerHTML=fake.map((d,idx)=>`
    <div class="bar-group">
      <div class="bar-pair">
        <div class="bar inc" style="height:${Math.round((d.i/mx)*120)}px" title="${months[idx]} Income: ${fmt(d.i)}"></div>
        <div class="bar exp" style="height:${Math.round((d.e/mx)*120)}px" title="${months[idx]} Expenses: ${fmt(d.e)}"></div>
      </div>
      <div class="bar-lbl">${months[idx]}</div>
    </div>`).join('');

  const sorted=transactions.slice().reverse();
  document.getElementById('h-tx-count').textContent=sorted.length+' entr'+(sorted.length!==1?'ies':'y');
  document.getElementById('h-tx-list').innerHTML=sorted.length?sorted.map((tx,ri)=>txHtml(tx,transactions.length-1-ri,false)).join(''):emptyHtml();
}

function renderProfile(){
  const t=getTotals(transactions);
  document.getElementById('p-total-inc').textContent=fmt(t.inc);
  document.getElementById('p-total-exp').textContent=fmt(t.exp);
  document.getElementById('p-tx-count').textContent=transactions.length;
  const sr=t.inc>0?Math.round((t.net/t.inc)*100):0;
  document.getElementById('p-savings-rate').textContent=sr+'%';

  const cats={};
  transactions.filter(tx=>tx.amount<0).forEach(tx=>{cats[tx.cat]=(cats[tx.cat]||0)+Math.abs(tx.amount);});
  const total=Object.values(cats).reduce((a,b)=>a+b,0)||1;
  const cc={food:'var(--amber)',transport:'var(--blue)',health:'var(--accent)',entertainment:'var(--purple)',other:'var(--sub)'};
  const sorted=Object.entries(cats).sort((a,b)=>b[1]-a[1]);
  document.getElementById('p-categories').innerHTML=sorted.length?sorted.map(([cat,val])=>`
    <div class="activity-row">
      <div class="activity-lbl" style="color:${cc[cat]||'var(--sub)'}">${cat}</div>
      <div class="activity-bar-bg"><div class="activity-bar-fill" style="width:${Math.round((val/total)*100)}%;background:${cc[cat]||'var(--sub)'}"></div></div>
      <div class="activity-val">${fmt(val)}</div>
    </div>`).join(''):'<p style="color:var(--muted);font-size:14px">No expense data yet</p>';
}

function setType(t){
  txType=t;
  document.getElementById('incomeBtn').classList.toggle('active',t==='income');
  document.getElementById('expenseBtn').classList.toggle('active',t==='expense');
}

function addTx(){
  const desc=document.getElementById('desc').value.trim();
  const raw=parseFloat(document.getElementById('amount').value);
  const cat=document.getElementById('cat').value;
  if(!desc||isNaN(raw)||raw<=0){
    const el=document.getElementById(desc?'amount':'desc');
    el.style.borderColor='var(--red)';setTimeout(()=>el.style.borderColor='',1200);return;
  }
  const amount=txType==='expense'?-raw:raw;
  const time=new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'})+' · '+new Date().toLocaleDateString('en-US',{month:'short',day:'numeric'});
  transactions.push({desc,amount,cat:txType==='income'?'income':cat,time});
  renderAll();
  document.getElementById('desc').value='';
  document.getElementById('amount').value='';
  toast('Transaction added!');
}

function deleteTx(i){transactions.splice(i,1);renderAll();toast('Transaction removed')}

function setStab(tab,btn){
  document.querySelectorAll('.settings-panel').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.settings-nav-item').forEach(b=>b.classList.remove('active'));
  document.getElementById('sp-'+tab).classList.add('active');
  btn.classList.add('active');
}

function setCurrency(btn){
  document.querySelectorAll('.currency-opt').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  toast('Currency set to '+btn.textContent.trim());
}

function setAccent(color,el){
  document.querySelectorAll('.swatch').forEach(s=>s.classList.remove('active'));
  el.classList.add('active');
  document.documentElement.style.setProperty('--accent',color);
  toast('Accent color updated!');
}

function toast(msg){
  const el=document.getElementById('toast');
  el.textContent=msg;el.classList.add('show');
  clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),2400);
}

function renderAll(){renderDashboard();renderTxPage();renderHistory();renderProfile();}
renderAll();
