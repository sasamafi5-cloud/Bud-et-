// ===================================================================
// DATA
// ===================================================================
const CATS = [
  {id:'food',label:'Hrana',icon:'🍔',color:'#f472b6'},
  {id:'fuel',label:'Gorivo',icon:'⛽',color:'#fb923c'},
  {id:'bills',label:'Računi',icon:'📄',color:'#60a5fa'},
  {id:'fun',label:'Zabava',icon:'🎮',color:'#a78bfa'},
  {id:'shop',label:'Kupovina',icon:'🛍️',color:'#34d399'},
  {id:'health',label:'Zdravlje',icon:'❤️',color:'#f87171'},
  {id:'travel',label:'Putovanje',icon:'✈️',color:'#38bdf8'},
  {id:'salary',label:'Plata',icon:'💼',color:'#22d3ee'},
  {id:'other',label:'Ostalo',icon:'💡',color:'#94a3b8'},
];

const DEFAULT_TXS = [
  {id:1,type:'income',amount:120000,category:'salary',desc:'Plata - maj 2026',date:'2026-05-01',time:'08:00'},
  {id:2,type:'expense',amount:2500,category:'food',desc:'Maxi prodavnica',date:'2026-05-20',time:'14:22'},
  {id:3,type:'expense',amount:3500,category:'fuel',desc:'Gorivo NIS',date:'2026-05-19',time:'18:30'},
  {id:4,type:'expense',amount:1890,category:'shop',desc:'Online kupovina',date:'2026-05-18',time:'11:30'},
  {id:5,type:'expense',amount:620,category:'health',desc:'Apoteka Benu',date:'2026-05-18',time:'16:40'},
  {id:6,type:'expense',amount:1750,category:'fun',desc:'Restoran Toro',date:'2026-05-17',time:'20:11'},
  {id:7,type:'expense',amount:350,category:'bills',desc:'Kafić Time',date:'2026-05-20',time:'12:19'},
  {id:8,type:'income',amount:25000,category:'other',desc:'Bonus',date:'2026-05-15',time:'09:00'},
];

let transactions = load('mb_txs', DEFAULT_TXS);
if(transactions.some(t=>t.date&&t.date.startsWith('2024'))){
  transactions = DEFAULT_TXS;
  save('mb_txs', DEFAULT_TXS);
}

let budgets = load('mb_budgets', [
  {id:1,category:'food',limit:20000,spent:2500},
  {id:2,category:'fuel',limit:10000,spent:3500},
  {id:3,category:'bills',limit:8000,spent:350},
]);
let goals = load('mb_goals', [
  {id:1,name:'Telefon',icon:'📱',target:80000,saved:32000,color:'#7c6cff'},
  {id:2,name:'Putovanje',icon:'✈️',target:150000,saved:45000,color:'#38bdf8'},
  {id:3,name:'Auto',icon:'🚗',target:800000,saved:120000,color:'#22d3ee'},
]);
let reminders = load('mb_reminders', [
  {id:1,name:'Struja',amount:3500,dueDate:'2026-06-01',done:false},
  {id:2,name:'Internet',amount:1200,dueDate:'2026-06-05',done:false},
]);

let groqKey = load('mb_groq_key', '');
let userName = load('mb_username', 'Šefe');
let aiPersonality = load('mb_personality', 'futuristic');
let voiceGender = load('mb_voice', 'female');
let aiModel = load('mb_model', 'llama3-8b-8192');
let wakeWordEnabled = false;
let wakeWord = 'Hej Budžet';
let avatarImg = load('mb_avatar_img', null);
let aiStatus = 'offline';
let addType = 'expense';
let addCat = 'food';
let txFilter = 'all';
let chatMessages = [];
let isSpeaking = false;
let isListening = false;
let avatarMini = false;
let ambientPulse = true;
let themeMode = load('mb_theme_mode', 'dark');

const CSS_VARS = load('mb_css_vars', {
  '--acc1':'#7c6cff','--acc2':'#a78bfa','--acc3':'#38bdf8',
  '--green':'#22d3ee','--pink':'#f472b6','--glow':'#7c6cff',
  '--sh':'8px','--sb':'24px','--glass':'18px',
  '--avatar-glow-size':'60px',
  '--float-speed':'3s','--glow-pulse':'2s','--anim-speed':'1',
  '--avatar-opacity':'1',
  '--ambient-color':'#7c6cff',
  '--ambient-intensity':'0.45',
  '--fi':'8px',
});

// ===================================================================
// STORAGE
// ===================================================================
function load(k,def){try{const v=localStorage.getItem(k);return v?JSON.parse(v):def;}catch{return def;}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch{}}

// ===================================================================
// CSS VARS ENGINE
// ===================================================================
function applyCSSVars(){
  const r = document.documentElement;
  Object.entries(CSS_VARS).forEach(([k,v])=>r.style.setProperty(k,v));
}
function setCSSVar(k,v){CSS_VARS[k]=v;document.documentElement.style.setProperty(k,v);save('mb_css_vars',CSS_VARS);}

// ===================================================================
// FMT
// ===================================================================
function fmt(n){return Number(n).toLocaleString('sr-RS')+' RSD';}
function fmtS(n){return Number(n).toLocaleString('sr-RS');}

// ===================================================================
// NOTIFY
// ===================================================================
function notify(msg,type='info'){
  const el=document.getElementById('notif');
  el.textContent=msg;
  const colors={success:'rgba(34,211,238,0.85)',error:'rgba(239,68,68,0.85)',info:'rgba(124,108,255,0.85)'};
  el.style.background=colors[type]||colors.info;
  el.style.display='block';
  clearTimeout(el._t);
  el._t=setTimeout(()=>el.style.display='none',3000);
}

// ===================================================================
// PAGES
// ===================================================================
function showPage(name){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));
  document.getElementById('page-'+name).classList.add('active');
  const nb=document.getElementById('nav-'+name);
  if(nb)nb.classList.add('active');
  if(name==='home')renderHome();
  if(name==='transactions')renderTransactions();
  if(name==='stats')renderStats();
  if(name==='profile')renderProfile();
}

// ===================================================================
// OVERLAYS
// ===================================================================
function openOverlay(id){document.getElementById(id).classList.add('show');}
function closeOverlay(id){document.getElementById(id).classList.remove('show');}

// ===================================================================
// CALCS
// ===================================================================
function calcTotals(){
  const income=transactions.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0);
  const expense=transactions.filter(t=>t.type==='expense').reduce((s,t)=>s+t.amount,0);
  return {income,expense,balance:income-expense};
}

// ===================================================================
// HOME
// ===================================================================
function renderHome(){
  const {income,expense,balance}=calcTotals();
  const now=new Date();
  const months=['Januar','Februar','Mart','April','Maj','Jun','Jul','Avgust','Septembar','Oktobar','Novembar','Decembar'];
  const lbl=document.getElementById('home-chart-label');
  if(lbl)lbl.textContent=months[now.getMonth()]+' '+now.getFullYear();
  document.getElementById('home-username').textContent=userName;
  document.getElementById('home-balance').textContent=fmt(balance);
  const incEl=document.getElementById('home-income');
  const expEl=document.getElementById('home-expense');
  if(incEl){incEl.textContent=fmtS(income)+' RSD';incEl.style.fontSize=income>=1000000?'12px':income>=100005?'13px':'15px';}
  if(expEl){expEl.textContent=fmtS(expense)+' RSD';expEl.style.fontSize=expense>=1000000?'12px':expense>=100005?'13px':'15px';}
  document.getElementById('home-trend').innerHTML=balance>=0?'<span>↗</span><span>Pozitivno stanje</span>':'<span>↘</span><span>Negativno stanje</span>';
  document.getElementById('home-trend').style.color=balance>=0?'var(--green)':'var(--pink)';
  document.getElementById('home-ai-insight').innerHTML=getAIInsight(income,expense,balance);
  renderHomeChart(income,expense);
  renderHomeCats();
  renderRecentTxs();
}

function getAIInsight(income,expense,balance){
  const pct=income>0?Math.round((expense/income)*100):0;
  if(pct>80)return `${userName}, rashodi su ${pct}% od prihoda! ⚠️ Preporučujem smanjenje troškova zabave.`;
  if(pct>50)return `${userName}, rashodi su ${pct}% od prihoda. Solidno, ali ima prostora za poboljšanje 📊`;
  return `${userName}, super štediš! Rashodi su samo ${pct}% od prihoda. Uštedeo si ${fmt(balance)} 🎉`;
}

function renderHomeChart(income,expense){
  const svg=document.getElementById('home-chart');
  if(!svg) return;
  const w=300,h=55;
  const incPts=[0.3,0.45,0.6,0.75,0.85,0.9,1.0].map(f=>Math.round(income*f*0.9));
  const expPts=[0.2,0.35,0.5,0.6,0.7,0.8,1.0].map(f=>Math.round(expense*f*0.9));
  function polyline(data,color){
    const max=Math.max(...data,1);
    const pts=data.map((v,i)=>`${(i/(data.length-1))*w},${h-(v/max)*(h-6)}`).join(' ');
    return `<defs><linearGradient id="g${color.replace('#','')}" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="${color}" stop-opacity="0.4"/><stop offset="100%" stop-color="${color}" stop-opacity="0.02"/></linearGradient></defs>
    <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  svg.innerHTML=polyline(incPts,'#22d3ee')+polyline(expPts,'#f472b6');
}

function renderHomeCats(){
  const byCat=CATS.map(c=>({...c,val:transactions.filter(t=>t.type==='expense'&&t.category===c.id).reduce((s,t)=>s+t.amount,0)})).filter(c=>c.val>0).sort((a,b)=>b.val-a.val);
  const el=document.getElementById('home-cats');
  el.innerHTML=byCat.slice(0,5).map(c=>`
    <div style="min-width:80px;padding:13px 10px;background:${c.color}11;border:1px solid ${c.color}33;border-radius:17px;text-align:center;flex-shrink:0;backdrop-filter:blur(8px)">
      <div style="font-size:22px">${c.icon}</div>
      <div style="font-size:10px;color:var(--muted);margin-top:4px">${c.label}</div>
      <div style="font-size:12px;font-weight:800;color:${c.color};margin-top:2px">${fmtS(c.val)}</div>
    </div>`).join('');
}

function renderRecentTxs(){
  const el=document.getElementById('home-recent-txs');
  el.innerHTML=transactions.slice(0,5).map(tx=>txHTML(tx)).join('');
}

function txHTML(tx){
  const cat=CATS.find(c=>c.id===tx.category)||CATS[CATS.length-1];
  return `<div class="tx-item">
    <div class="tx-icon" style="background:${cat.color}18;border:1px solid ${cat.color}33">${cat.icon}</div>
    <div class="tx-info">
      <div class="tx-name">${tx.desc}</div>
      <div class="tx-meta">${cat.label} · ${tx.date} ${tx.time}</div>
    </div>
    <div style="text-align:right">
      <div class="tx-amount" style="color:${tx.type==='income'?'var(--green)':'var(--pink)'}">${tx.type==='income'?'+':'-'}${fmt(tx.amount)}</div>
      <button onclick="deleteTx(${tx.id})" style="background:none;border:none;color:rgba(239,68,68,0.4);font-size:11px;cursor:pointer;margin-top:3px">✕ obriši</button>
    </div>
  </div>`;
}

// ===================================================================
// TRANSACTIONS
// ===================================================================
function setTxFilter(f,btn){
  txFilter=f;
  document.querySelectorAll('.ftab').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  renderTransactions();
}

function renderTransactions(){
  const search=(document.getElementById('tx-search')?.value||'').toLowerCase();
  const filtered=transactions.filter(t=>{
    if(txFilter==='income'&&t.type!=='income')return false;
    if(txFilter==='expense'&&t.type!=='expense')return false;
    if(search&&!t.desc.toLowerCase().includes(search))return false;
    return true;
  });
  const grouped=filtered.reduce((acc,tx)=>{
    if(!acc[tx.date])acc[tx.date]=[];
    acc[tx.date].push(tx);return acc;
  },{});
  const sorted=Object.keys(grouped).sort((a,b)=>new Date(b)-new Date(a));
  const el=document.getElementById('tx-list');
  if(filtered.length===0){el.innerHTML='<div style="text-align:center;color:var(--muted);margin-top:50px;font-size:14px">Nema transakcija 🤷</div>';return;}
  el.innerHTML=sorted.map(d=>`<div class="date-label">${d}</div>${grouped[d].map(tx=>txHTML(tx)).join('')}`).join('');
}

function deleteTx(id){
  transactions=transactions.filter(t=>t.id!==id);
  save('mb_txs',transactions);
  renderTransactions();
  renderHome();
  notify('Transakcija obrisana','info');
}

// ===================================================================
// ADD TRANSACTION
// ===================================================================
function openAddTx(type){
  addType=type||'expense';
  addCat='food';
  document.getElementById('add-amount').value='';
  document.getElementById('add-desc').value='';
  document.getElementById('add-date').value=new Date().toISOString().slice(0,10);
  document.getElementById('add-time').value='12:00';
  setAddType(addType);
  buildCatGrid();
  openOverlay('add-tx-overlay');
}

function openAddTxFromAI(type){
  closeOverlay('ai-panel');
  setTimeout(()=>openAddTx(type),200);
}

function setAddType(t){
  addType=t;
  const expBtn=document.getElementById('add-type-exp');
  const incBtn=document.getElementById('add-type-inc');
  document.getElementById('add-tx-title').textContent=t==='expense'?'➕ Novi Rashod':'➕ Novi Prihod';
  if(t==='expense'){
    expBtn.className='btn btn-pink btn-sm';expBtn.style.flex='1';expBtn.style.padding='11px';
    incBtn.className='btn btn-ghost btn-sm';incBtn.style.flex='1';incBtn.style.padding='11px';
    document.getElementById('add-save-btn').className='btn btn-full btn-pink';
  } else {
    incBtn.className='btn btn-green btn-sm';incBtn.style.flex='1';incBtn.style.padding='11px';
    expBtn.className='btn btn-ghost btn-sm';expBtn.style.flex='1';expBtn.style.padding='11px';
    document.getElementById('add-save-btn').className='btn btn-full btn-green';
  }
}

function buildCatGrid(){
  const grid=document.getElementById('add-cat-grid');
  grid.innerHTML=CATS.map(c=>`
    <button class="cat-btn${addCat===c.id?' selected':''}" onclick="selectCat('${c.id}')" style="${addCat===c.id?'border-color:'+c.color+';background:'+c.color+'18;color:'+c.color:''}">
      <div class="cat-emoji">${c.icon}</div>
      <div class="cat-name">${c.label}</div>
    </button>`).join('');
}

function selectCat(id){
  addCat=id;
  buildCatGrid();
}

function saveTransaction(){
  const amount=parseFloat(document.getElementById('add-amount').value);
  if(!amount||isNaN(amount)){notify('Unesite validan iznos','error');return;}
  const tx={
    id:Date.now(),type:addType,amount,category:addCat,
    desc:document.getElementById('add-desc').value||(CATS.find(c=>c.id===addCat)?.label||'Transakcija'),
    date:document.getElementById('add-date').value,
    time:document.getElementById('add-time').value,
  };
  transactions.unshift(tx);
  if(tx.type==='expense'){
    budgets=budgets.map(b=>b.category===tx.category?{...b,spent:b.spent+tx.amount}:b);
    save('mb_budgets',budgets);
  }
  save('mb_txs',transactions);
  closeOverlay('add-tx-overlay');
  renderHome();
  notify(`✅ ${addType==='expense'?'Rashod':'Prihod'} sačuvan!`,'success');
}

// ===================================================================
// STATS
// ===================================================================
function renderStats(){
  const {income,expense,balance}=calcTotals();
  const sc=document.getElementById('stats-cards');
  sc.innerHTML=[
    {label:'Prihodi',val:fmt(income),color:'var(--green)',icon:'📈'},
    {label:'Rashodi',val:fmt(expense),color:'var(--pink)',icon:'📉'},
    {label:'Saldo',val:fmt(balance),color:'var(--acc2)',icon:'💰'},
    {label:'Transakcije',val:transactions.length,color:'var(--acc3)',icon:'📋'},
  ].map(s=>`<div class="card" style="padding:16px"><div style="font-size:20px;margin-bottom:7px">${s.icon}</div><div style="font-size:13px;font-weight:800;color:${s.color};margin-bottom:3px">${s.val}</div><div style="font-size:11px;color:var(--muted)">${s.label}</div></div>`).join('');
  renderDonut();
  renderBarChart();
  renderBudgets();
  renderGoals();
}

function renderDonut(){
  const byCat=CATS.map(c=>({...c,val:transactions.filter(t=>t.type==='expense'&&t.category===c.id).reduce((s,t)=>s+t.amount,0)})).filter(c=>c.val>0);
  const total=byCat.reduce((s,c)=>s+c.val,0);
  const svg=document.getElementById('donut-svg');
  const leg=document.getElementById('donut-legend');
  if(!svg) return;
  if(!total){svg.innerHTML='<text x="57" y="63" text-anchor="middle" fill="#6b7a99" font-size="11">Nema podataka</text>';leg.innerHTML='';return;}
  const cx=57,cy=57,r=42,inner=26;
  let angle=-90;
  let paths='';
  byCat.slice(0,6).forEach(c=>{
    const sweep=(c.val/total)*360;
    const sa=angle,ea=angle+sweep-1;
    angle+=sweep;
    const rad=a=>({x:cx+r*Math.cos(a*Math.PI/180),y:cy+r*Math.sin(a*Math.PI/180)});
    const ri=a=>({x:cx+inner*Math.cos(a*Math.PI/180),y:cy+inner*Math.sin(a*Math.PI/180)});
    const s=rad(sa),e=rad(ea),is=ri(sa);
    const lg=sweep>180?1:0;
    paths+=`<path d="M${s.x} ${s.y} A${r} ${r} 0 ${lg} 1 ${e.x} ${e.y} A${inner} ${inner} 0 ${lg} 0 ${is.x} ${is.y} Z" fill="${c.color}" opacity="0.88" style="filter:drop-shadow(0 0 4px ${c.color}66)"/>`;
  });
  paths+=`<circle cx="${cx}" cy="${cy}" r="${inner-2}" fill="var(--card)" opacity="0.96"/>`;
  svg.innerHTML=paths;
  leg.innerHTML=byCat.slice(0,5).map(c=>`
    <div class="legend-item">
      <span style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--muted)">
        <span class="legend-dot" style="background:${c.color}"></span>
        ${c.icon} ${c.label}
      </span>
      <span style="font-size:12px;font-weight:700;color:${c.color}">${((c.val/total)*100).toFixed(0)}%</span>
    </div>`).join('');
}

function renderBarChart(){
  const {income:mi,expense:me}=calcTotals();
  const months=[{label:'Mar',income:85000,expense:60000},{label:'Apr',income:95000,expense:67000},{label:'Maj',income:mi,expense:me}];
  const max=Math.max(...months.flatMap(m=>[m.income,m.expense]),1);
  const H=80;
  const el=document.getElementById('bar-chart');
  el.innerHTML=months.map(m=>`
    <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:3px">
      <div style="width:100%;display:flex;gap:3px;align-items:flex-end">
        <div style="flex:1;height:${Math.max(2,(m.income/max)*(H-18))}px;background:linear-gradient(0deg,rgba(34,211,238,0.7),rgba(34,211,238,0.25));border-radius:5px 5px 0 0;box-shadow:0 0 8px rgba(34,211,238,0.3);min-height:2px"></div>
        <div style="flex:1;height:${Math.max(2,(m.expense/max)*(H-18))}px;background:linear-gradient(0deg,rgba(244,114,182,0.7),rgba(244,114,182,0.25));border-radius:5px 5px 0 0;box-shadow:0 0 8px rgba(244,114,182,0.3);min-height:2px"></div>
      </div>
      <span style="font-size:9px;color:var(--muted)">${m.label}</span>
    </div>`).join('');
}

function renderBudgets(){
  const el=document.getElementById('budgets-list');
  el.innerHTML=budgets.map(b=>{
    const cat=CATS.find(c=>c.id===b.category)||CATS[0];
    const pct=Math.min((b.spent/b.limit)*100,100);
    const over=b.spent>b.limit;
    return `<div class="card" style="padding:15px;margin-bottom:10px">
      <div style="display:flex;justify-content:space-between;margin-bottom:9px">
        <span style="font-size:13px;font-weight:600">${cat.icon} ${cat.label}</span>
        <span style="font-size:12px;color:${over?'var(--pink)':'var(--muted)'}">${fmt(b.spent)} / ${fmt(b.limit)}</span>
      </div>
      <div class="progress-wrap">
        <div class="progress-bar" style="width:${pct}%;background:${over?'linear-gradient(90deg,#ef4444,#fca5a5)':'linear-gradient(90deg,'+cat.color+','+cat.color+'88)'};box-shadow:0 0 10px ${cat.color}55"></div>
      </div>
      ${over?'<div style="font-size:11px;color:var(--pink);margin-top:5px">⚠️ Limit prekoračen!</div>':''}
    </div>`;
  }).join('');
}

function renderGoals(){
  const el=document.getElementById('goals-list');
  el.innerHTML=goals.map(g=>{
    const pct=Math.min((g.saved/g.target)*100,100);
    const r=35,circ=2*Math.PI*r;
    return `<div class="card goal-card" style="margin-bottom:11px">
      <div class="goal-circle">
        <svg width="82" height="82">
          <circle cx="41" cy="41" r="${r}" fill="none" stroke="${g.color}22" stroke-width="7"/>
          <circle cx="41" cy="41" r="${r}" fill="none" stroke="${g.color}" stroke-width="7"
            stroke-dasharray="${circ}" stroke-dashoffset="${circ*(1-pct/100)}"
            stroke-linecap="round" transform="rotate(-90 41 41)"
            style="filter:drop-shadow(0 0 5px ${g.color});transition:stroke-dashoffset 1s ease"/>
        </svg>
        <div class="goal-inner">
          <div style="font-size:17px">${g.icon}</div>
          <div style="font-size:10px;color:${g.color};font-weight:700">${pct.toFixed(0)}%</div>
        </div>
      </div>
      <div style="flex:1">
        <div style="font-size:14px;font-weight:700;margin-bottom:4px">${g.name}</div>
        <div style="font-size:12px;color:var(--muted)">${fmt(g.saved)} / ${fmt(g.target)}</div>
        <div style="font-size:11px;color:${g.color};margin-top:5px">Još ${fmt(g.target-g.saved)} do cilja</div>
      </div>
    </div>`;
  }).join('');
}

function setStatsFilter(f,btn){
  document.querySelectorAll('#page-stats .ftab').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
}

// ===================================================================
// PROFILE
// ===================================================================
function renderProfile(){
  const {income,expense,balance}=calcTotals();
  const score=Math.min(100,Math.max(0,Math.round((balance/Math.max(income,1))*100)));
  document.getElementById('prof-name').textContent=userName;
  document.getElementById('score-val').textContent=score+'/100';
  document.getElementById('score-fill').style.width=score+'%';
  document.getElementById('score-msg').textContent=score>=70?'✨ Odlično finansijsko upravljanje!':score>=40?'📊 Dobro, ima prostora za napredak':'⚠️ Pazi na troškove';
  const ps=document.getElementById('profile-stats');
  ps.innerHTML=[
    {label:'Fin. skor',val:score+'/100',color:'var(--acc2)',icon:'📊'},
    {label:'Transakcije',val:transactions.length,color:'var(--acc3)',icon:'💳'},
    {label:'Ukupni prihodi',val:fmt(income),color:'var(--green)',icon:'📈'},
    {label:'Ukupni rashodi',val:fmt(expense),color:'var(--pink)',icon:'📉'},
  ].map(s=>`<div class="card" style="padding:16px"><div style="font-size:20px;margin-bottom:7px">${s.icon}</div><div style="font-size:13px;font-weight:800;color:${s.color};margin-bottom:3px">${s.val}</div><div style="font-size:11px;color:var(--muted)">${s.label}</div></div>`).join('');
  renderReminders();
}

function renderReminders(){
  const el=document.getElementById('reminders-list');
  el.innerHTML=reminders.map(r=>`
    <div class="reminder-item" style="border-color:${r.done?'var(--border)':'rgba(244,114,182,0.3)'}">
      <div style="width:38px;height:38px;border-radius:12px;background:rgba(244,114,182,0.1);display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">📄</div>
      <div style="flex:1">
        <div style="font-size:13px;font-weight:600;text-decoration:${r.done?'line-through':''};color:${r.done?'var(--muted)':'var(--text)'}">${r.name}</div>
        <div style="font-size:11px;color:var(--muted)">Rok: ${r.dueDate} · ${fmt(r.amount)}</div>
      </div>
      <button class="reminder-check" onclick="toggleReminder(${r.id})" style="background:${r.done?'rgba(34,211,238,0.15)':'var(--card)'};border:1px solid ${r.done?'var(--green)':'var(--border)'};color:${r.done?'var(--green)':'var(--muted)'}">
        ${r.done?'✓':'○'}
      </button>
    </div>`).join('');
}

function toggleReminder(id){
  reminders=reminders.map(r=>r.id===id?{...r,done:!r.done}:r);
  save('mb_reminders',reminders);
  renderReminders();
}

// ===================================================================
// BUDGET & GOAL MODALS
// ===================================================================
function openAddGoal(){openOverlay('add-goal-overlay');}
function openAddBudget(){
  const sel=document.getElementById('budget-cat');
  sel.innerHTML=CATS.map(c=>`<option value="${c.id}">${c.icon} ${c.label}</option>`).join('');
  openOverlay('add-budget-overlay');
}

function saveGoal(){
  const name=document.getElementById('goal-name').value;
  const target=parseFloat(document.getElementById('goal-target').value);
  if(!name||!target){notify('Popunite sva polja','error');return;}
  goals.push({id:Date.now(),name,icon:document.getElementById('goal-icon').value||'🎯',target,saved:parseFloat(document.getElementById('goal-saved').value)||0,color:document.getElementById('goal-color').value});
  save('mb_goals',goals);
  closeOverlay('add-goal-overlay');
  renderGoals();
  notify('✅ Cilj dodat!','success');
}

function saveBudget(){
  const limit=parseFloat(document.getElementById('budget-limit').value);
  if(!limit){notify('Unesite limit','error');return;}
  const cat=document.getElementById('budget-cat').value;
  const spent=transactions.filter(t=>t.type==='expense'&&t.category===cat).reduce((s,t)=>s+t.amount,0);
  budgets.push({id:Date.now(),category:cat,limit,spent});
  save('mb_budgets',budgets);
  closeOverlay('add-budget-overlay');
  renderBudgets();
  notify('✅ Budžet dodat!','success');
}

// ===================================================================
// SETTINGS
// ===================================================================
function openSettings(){
  document.getElementById('username-input').value=userName;
  document.getElementById('groq-key-input').value=groqKey;
  document.getElementById('ai-model-sel').value=aiModel;
  buildPersonalityBtns();
  buildVoiceBtns();
  buildColorPickers();
  buildNeuSliders();
  buildGlassSliders();
  buildAnimSliders();
  buildAvatarSliders();
  buildAmbientSliders();
  updateAvatarPreviewInSettings();
  setThemeModeUI();
  openOverlay('settings-overlay');
}

function switchStab(name,btn){
  document.querySelectorAll('.stab').forEach(b=>b.classList.remove('active'));
  document.querySelectorAll('.stab-content').forEach(c=>c.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('stab-'+name).classList.add('active');
}

function setThemeMode(m){
  themeMode=m;
  save('mb_theme_mode',m);
  if(m==='dark')document.body.classList.remove('light');
  else if(m==='light')document.body.classList.add('light');
  else{const dark=window.matchMedia('(prefers-color-scheme: dark)').matches;document.body.classList.toggle('light',!dark);}
  setThemeModeUI();
}

function setThemeModeUI(){
  ['dark','light','auto'].forEach(m=>{
    const btn=document.getElementById('tm-'+m);
    if(!btn)return;
    if(m===themeMode){btn.className='btn btn-primary btn-sm';btn.style.flex='1';btn.style.padding='10px';}
    else{btn.className='btn btn-ghost btn-sm';btn.style.flex='1';btn.style.padding='10px';}
  });
}

function buildColorPickers(){
  const items=[
    {key:'--acc1',label:'Primarna boja'},
    {key:'--acc2',label:'Sekundarna boja'},
    {key:'--acc3',label:'Tercijarna boja'},
    {key:'--green',label:'Prihod boja'},
    {key:'--pink',label:'Rashod boja'},
    {key:'--glow',label:'Glow boja'},
  ];
  document.getElementById('color-pickers').innerHTML=items.map(i=>`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
      <span style="font-size:13px">${i.label}</span>
      <input type="color" value="${CSS_VARS[i.key]||'#7c6cff'}" onchange="setCSSVar('${i.key}',this.value)">
    </div>`).join('');
}

function buildSliders(containerId,items){
  document.getElementById(containerId).innerHTML=items.map(i=>`
    <div style="margin-bottom:15px">
      <div style="display:flex;justify-content:space-between;margin-bottom:5px">
        <span style="font-size:12px;color:var(--muted)">${i.label}</span>
        <span style="font-size:12px;color:var(--acc2)" id="sv-${i.key.replace(/[^a-z0-9]/gi,'')}">${CSS_VARS[i.key]?.replace(i.unit||'','')||i.def}</span>
      </div>
      <input type="range" min="${i.min}" max="${i.max}" step="${i.step||1}" value="${parseFloat(CSS_VARS[i.key])||i.def}"
        oninput="setCSSVar('${i.key}',this.value+(${JSON.stringify(i.unit||'')}));document.getElementById('sv-${i.key.replace(/[^a-z0-9]/gi,'')}').textContent=this.value">
    </div>`).join('');
}

function buildNeuSliders(){
  buildSliders('neu-sliders',[
    {key:'--sh',label:'Visina senke',min:0,max:20,def:8,unit:'px'},
    {key:'--sb',label:'Blur senke',min:0,max:60,def:24,unit:'px'},
  ]);
}
function buildGlassSliders(){
  buildSliders('glass-sliders',[
    {key:'--glass',label:'Glass blur',min:0,max:40,def:18,unit:'px'},
  ]);
}
function buildAnimSliders(){
  buildSliders('anim-sliders',[
    {key:'--fi',label:'Float intenzitet',min:0,max:25,def:8,unit:'px'},
  ]);
}
function buildAvatarSliders(){
  document.getElementById('avatar-sliders').innerHTML=[
    {key:'--avatar-w',label:'Širina avatara',min:30,max:180,def:82,unit:'px'},
    {key:'--avatar-h',label:'Visina avatara',min:30,max:180,def:82,unit:'px'},
    {key:'--avatar-opacity',label:'Providnost',min:10,max:100,def:100,unit:''},
    {key:'--avatar-glow-size',label:'Glow veličina',min:20,max:200,def:60,unit:'px'},
  ].map(i=>`
    <div style="margin-bottom:15px">
      <div style="display:flex;justify-content:space-between;margin-bottom:5px">
        <span style="font-size:12px;color:var(--muted)">${i.label}</span>
        <span style="font-size:12px;color:var(--acc2)" id="avs-${i.key.replace(/[^a-z]/gi,'')}">${parseFloat(CSS_VARS[i.key])||i.def}</span>
      </div>
      <input type="range" min="${i.min}" max="${i.max}" step="1" value="${parseFloat(CSS_VARS[i.key])||i.def}"
        oninput="updateAvatarSlider('${i.key}',this.value,'${i.unit}');document.getElementById('avs-${i.key.replace(/[^a-z]/gi,'')}').textContent=this.value">
    </div>`).join('');
}

function updateAvatarSlider(key,val,unit){
  const v=val+unit;
  setCSSVar(key,v);
  const body=document.getElementById('avatar-body');
  const ambient=document.getElementById('avatar-ambient');
  if(key==='--avatar-w'){body.style.width=v;}
  if(key==='--avatar-h'){body.style.height=v;}
  if(key==='--avatar-opacity'){body.style.opacity=val/100;setCSSVar('--avatar-opacity',val/100);}
  if(key==='--avatar-glow-size'){ambient.style.width=v;ambient.style.height=v;}
}

function buildAmbientSliders(){
  document.getElementById('ambient-color-pick').value=CSS_VARS['--ambient-color']||'#7c6cff';
  document.getElementById('ambient-sliders').innerHTML=[
    {key:'--ambient-size',label:'Veličina',min:50,max:400,def:180,unit:'px'},
    {key:'--ambient-blur',label:'Blur',min:10,max:150,def:70,unit:'px'},
    {key:'--ambient-intensity',label:'Intenzitet (×10)',min:1,max:10,def:4.5,unit:''},
  ].map(i=>`
    <div style="margin-bottom:15px">
      <div style="display:flex;justify-content:space-between;margin-bottom:5px">
        <span style="font-size:12px;color:var(--muted)">${i.label}</span>
        <span style="font-size:12px;color:var(--acc2)" id="ams-${i.key.replace(/[^a-z]/gi,'')}">${parseFloat(CSS_VARS[i.key])||i.def}</span>
      </div>
      <input type="range" min="${i.min}" max="${i.max}" step="0.1" value="${parseFloat(CSS_VARS[i.key])||i.def}"
        oninput="updateAmbientSlider('${i.key}',this.value,'${i.unit}');document.getElementById('ams-${i.key.replace(/[^a-z]/gi,'')}').textContent=parseFloat(this.value).toFixed(1)">
    </div>`).join('');
}

function updateAmbientSlider(key,val,unit){
  setCSSVar(key,val+unit);
  const ambient=document.getElementById('avatar-ambient');
  if(key==='--ambient-size'){ambient.style.width=val+'px';ambient.style.height=val+'px';}
  if(key==='--ambient-blur'){ambient.style.filter='blur('+val+'px)';}
  if(key==='--ambient-intensity'){setCSSVar('--ambient-intensity',val/10);ambient.style.setProperty('--ambient-intensity',val/10);}
}

function updateAmbientColor(c){
  CSS_VARS['--ambient-color']=c;
  save('mb_css_vars',CSS_VARS);
  document.getElementById('avatar-ambient').style.background='radial-gradient(circle,'+c+'bb 0%,transparent 70%)';
  document.getElementById('avatar-status').style.boxShadow='0 0 8px '+c;
}

function toggleAmbientPulse(){
  ambientPulse=!ambientPulse;
  const btn=document.getElementById('ambient-pulse-btn');
  const ambient=document.getElementById('avatar-ambient');
  if(ambientPulse){btn.textContent='ON';btn.style.borderColor='var(--green)';btn.style.color='var(--green)';btn.style.background='rgba(34,211,238,0.15)';ambient.style.animationPlayState='running';}
  else{btn.textContent='OFF';btn.style.borderColor='var(--border)';btn.style.color='var(--muted)';btn.style.background='var(--card)';ambient.style.animationPlayState='paused';}
}

function buildPersonalityBtns(){
  const personalities={friendly:'😊 Prijateljski',professional:'💼 Profesionalni',funny:'😂 Šaljivi',futuristic:'🤖 Futuristički'};
  document.getElementById('personality-btns').innerHTML=Object.entries(personalities).map(([k,l])=>`
    <button onclick="setPersonality('${k}')" style="padding:10px 8px;border-radius:13px;border:1px solid ${aiPersonality===k?'var(--acc1)':'var(--border)'};background:${aiPersonality===k?'rgba(124,108,255,0.2)':'var(--card)'};color:${aiPersonality===k?'var(--acc2)':'var(--muted)'};font-weight:600;font-size:12px;cursor:pointer">${l}</button>`).join('');
}

function setPersonality(p){aiPersonality=p;save('mb_personality',p);buildPersonalityBtns();}

function buildVoiceBtns(){
  const voices={female:'👩 Ženski',male:'👨 Muški',robot:'🤖 Robot'};
  document.getElementById('voice-btns').innerHTML=Object.entries(voices).map(([k,l])=>`
    <button onclick="setVoice('${k}')" style="flex:1;padding:9px 0;border-radius:13px;border:1px solid ${voiceGender===k?'var(--acc2)':'var(--border)'};background:${voiceGender===k?'rgba(167,139,250,0.2)':'var(--card)'};color:${voiceGender===k?'var(--acc2)':'var(--muted)'};font-weight:600;font-size:12px;cursor:pointer">${l}</button>`).join('');
}

// ===================================================================
// SPEECH & VOICE INPUT
// ===================================================================
function setVoice(v){voiceGender=v;save('mb_voice',v);buildVoiceBtns();}

function speak(text){
  if(!window.speechSynthesis)return;
  window.speechSynthesis.cancel();
  const utt=new SpeechSynthesisUtterance(text);
  utt.lang='sr-RS';
  utt.rate=1.0;
  utt.pitch=voiceGender==='female'?1.3:voiceGender==='robot'?0.6:0.85;
  const voices=window.speechSynthesis.getVoices();
  const v=voices.find(v=>v.lang.startsWith('sr')||v.lang.startsWith('hr')||v.lang.startsWith('bs'));
  if(v)utt.voice=v;
  const body=document.getElementById('avatar-body');
  utt.onstart=()=>{isSpeaking=true;body.style.animation='float var(--float-speed) ease-in-out infinite, glowPulse 0.4s ease-in-out infinite';};
  utt.onend=()=>{isSpeaking=false;body.style.animation='float var(--float-speed) ease-in-out infinite';};
  window.speechSynthesis.speak(utt);
}

function startListening(){
  if(!('webkitSpeechRecognition' in window||'SpeechRecognition' in window)){notify('Govorni unos nije podržan u ovom browseru','error');return;}
  if(isListening){window.recognitionRef?.stop();setListeningUI(false);return;}
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const r=new SR();
  r.lang='sr-RS';r.continuous=false;r.interimResults=false;
  r.onresult=e=>{
    document.getElementById('chat-input').value=e.results[0][0].transcript;
    setListeningUI(false);
  };
  r.onerror=()=>setListeningUI(false);
  r.onend=()=>setListeningUI(false);
  window.recognitionRef=r;
  r.start();
  setListeningUI(true);
}

function setListeningUI(on){
  isListening=on;
  const btn=document.getElementById('mic-btn');
  if(btn){btn.textContent=on?'🔴':'🎤';btn.classList.toggle('listening',on);}
}

// ===================================================================
// AVATAR PREVIEW & UPLOADS
// ===================================================================
function processAvatarFile(file){
  showUploadStatus('⏳ Učitavam sliku...','info');

  if(file.size > 10 * 1024 * 1024){
    showUploadStatus('❌ Slika je prevelika (max 10MB)','error');
    return;
  }

  const reader = new FileReader();
  reader.onerror = function(){
    showUploadStatus('❌ Greška pri čitanju fajla','error');
  };

  reader.onload = function(e){
    const dataUrl = e.target.result;
    if(!dataUrl || dataUrl.length < 100){
      showUploadStatus('❌ Fajl nije validan','error');
      return;
    }

    const testImg = new Image();
    testImg.onerror = function(){
      showUploadStatus('❌ Slika ne može biti prikazana','error');
    };
    testImg.onload = function(){
      const isPng = file.type === 'image/png';
      applyAvatar(dataUrl, isPng);
      if(isPng){
        showUploadStatus('✅ PNG učitan — prozirna pozadina sačuvana!','success');
        document.getElementById('remove-bg-section').style.display = 'none';
      } else {
        showUploadStatus('✅ Slika učitana! Možeš ukloniti pozadinu ispod.','success');
        document.getElementById('remove-bg-section').style.display = 'block';
      }
    };
    testImg.src = dataUrl;
  };

  reader.readAsDataURL(file);
}

function showUploadStatus(msg, type){
  const el = document.getElementById('upload-status');
  if(!el) return;
  const colors = {
    success: 'rgba(34,211,238,0.15)',
    error:   'rgba(239,68,68,0.15)',
    info:    'rgba(124,108,255,0.15)'
  };
  const borders = {
    success: 'rgba(34,211,238,0.4)',
    error:   'rgba(239,68,68,0.4)',
    info:    'rgba(124,108,255,0.4)'
  };
  el.style.display = 'block';
  el.style.background = colors[type];
  el.style.border = '1px solid ' + borders[type];
  el.style.color = 'var(--text)';
  el.textContent = msg;
}

function applyAvatar(dataUrl, isPng){
  avatarImg = dataUrl;
  try {
    save('mb_avatar_img', dataUrl);
  } catch(e){
    console.warn('Slika prevelika za localStorage, koristim samo u memoriji');
  }

  const body = document.getElementById('avatar-body');
  body.className = 'avatar-body' + (isPng ? ' custom-img' : '');
  body.style.background = 'transparent';
  body.style.border = 'none';
  body.style.boxShadow = 'none';
  body.style.fontSize = '';
  body.style.filter = isPng
    ? 'drop-shadow(0 0 18px var(--acc1)) drop-shadow(0 0 35px rgba(124,108,255,0.35))'
    : '';
  body.innerHTML = `<img src="${dataUrl}" alt="avatar" style="width:100%;height:100%;object-fit:contain;display:block;${isPng?'border-radius:0':'border-radius:50%'}">`;

  updateAvatarPreviewInSettings();
}

function updateAvatarPreviewInSettings(){
  const prev = document.getElementById('settings-avatar-preview');
  if(!prev) return;
  if(avatarImg){
    prev.style.background = 'transparent';
    prev.style.border = '2px dashed var(--acc1)';
    prev.style.boxShadow = '0 0 16px rgba(124,108,255,0.3)';
    prev.innerHTML = `<img src="${avatarImg}" alt="avatar" style="width:100%;height:100%;object-fit:contain;display:block;border-radius:50%">`;
  } else {
    prev.innerHTML = '<span style="font-size:36px">🤖</span>';
    prev.style.background = 'radial-gradient(circle at 35% 35%,var(--acc1)cc,var(--acc2)55)';
    prev.style.border = '2px solid var(--border)';
    prev.style.boxShadow = '';
  }
}

function removeBackground(){
  if(!avatarImg){ notify('Nema učitane slike','error'); return; }
  showUploadStatus('🪄 Uklanjam pozadinu...','info');

  const img = new Image();
  img.onerror = function(){ showUploadStatus('❌ Greška','error'); };
  img.onload = function(){
    const canvas = document.getElementById('remove-bg-canvas');
    if(!canvas) return;
    const MAX = 800;
    let w = img.width, h = img.height;
    if(w > MAX || h > MAX){
      const r = Math.min(MAX/w, MAX/h);
      w = Math.round(w*r); h = Math.round(h*r);
    }
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);

    const imageData = ctx.getImageData(0, 0, w, h);
    const d = imageData.data;

    const pts = [
      [0,0],[w-1,0],[0,h-1],[w-1,h-1],
      [Math.floor(w/2),0],[0,Math.floor(h/2)],[w-1,Math.floor(h/2)],[Math.floor(w/2),h-1]
    ];
    let rS=0,gS=0,bS=0;
    pts.forEach(([x,y])=>{
      const i=(y*w+x)*4;
      rS+=d[i]; gS+=d[i+1]; bS+=d[i+2];
    });
    const bgR=rS/pts.length, bgG=gS/pts.length, bgB=bS/pts.length;

    const tol = 55;
    for(let i=0; i<d.length; i+=4){
      const dr=Math.abs(d[i]-bgR), dg=Math.abs(d[i+1]-bgG), db=Math.abs(d[i+2]-bgB);
      if(dr<tol && dg<tol && db<tol) d[i+3]=0;
    }
    ctx.putImageData(imageData,0,0);

    const result = canvas.toDataURL('image/png');
    applyAvatar(result, true);
    document.getElementById('remove-bg-section').style.display = 'none';
    showUploadStatus('✅ Pozadina uklonjena! Figura lebdi bez okvira 🎉','success');
  };
  img.src = avatarImg;
}

function resetAvatar(){
  avatarImg = null;
  try{ localStorage.removeItem('mb_avatar_img'); }catch{}
  const body = document.getElementById('avatar-body');
  body.innerHTML = '🤖';
  body.className = 'avatar-body';
  body.style.background = 'radial-gradient(circle at 35% 35%,var(--acc1)cc,var(--acc2)66)';
  body.style.boxShadow = '0 0 var(--avatar-glow-size) var(--avatar-glow),inset 0 1px 0 rgba(255,255,255,0.3)';
  body.style.border = '2px solid rgba(124,108,255,0.5)';
  body.style.fontSize = '38px';
  body.style.filter = '';
  document.getElementById('remove-bg-section').style.display = 'none';
  const st = document.getElementById('upload-status');
  if(st) st.style.display = 'none';
  updateAvatarPreviewInSettings();
  notify('Avatar resetovan','info');
}

function toggleAvatarMini(){
  avatarMini=!avatarMini;
  const body=document.getElementById('avatar-body');
  const toggle=document.getElementById('avatar-mini-toggle');
  const ambient=document.getElementById('avatar-ambient');
  if(avatarMini){
    body.style.width='44px';body.style.height='44px';body.style.fontSize='22px';
    ambient.style.width='55px';ambient.style.height='55px';
    toggle.textContent='+';
  } else {
    body.style.width='var(--avatar-w)';body.style.height='var(--avatar-h)';body.style.fontSize='38px';
    ambient.style.width='var(--avatar-glow-size)';ambient.style.height='var(--avatar-glow-size)';
    toggle.textContent='−';
  }
}

function resetTheme(){
  const def={
    '--acc1':'#7c6cff','--acc2':'#a78bfa','--acc3':'#38bdf8',
    '--green':'#22d3ee','--pink':'#f472b6','--glow':'#7c6cff',
    '--sh':'8px','--sb':'24px','--glass':'18px',
    '--avatar-glow-size':'60px','--float-speed':'3s','--glow-pulse':'2s',
    '--avatar-opacity':'1','--ambient-color':'#7c6cff','--ambient-intensity':'0.45','--fi':'8px',
  };
  Object.assign(CSS_VARS,def);
  save('mb_css_vars',CSS_VARS);
  applyCSSVars();
  notify('✅ Tema resetovana','info');
}

function saveUsername(){
  const val=document.getElementById('username-input').value.trim();
  if(!val){notify('Unesite ime','error');return;}
  userName=val;
  save('mb_username',userName);
  document.getElementById('home-username').textContent=userName;
  document.getElementById('prof-name').textContent=userName;
  notify(`✅ Zdravo, ${userName}!`,'success');
}

function saveGroqKey(){
  groqKey=document.getElementById('groq-key-input').value.trim();
  save('mb_groq_key',groqKey);
  notify('✅ API ključ sačuvan','success');
}

async function testGroq(){
  if(!groqKey){notify('Unesite API ključ','error');return;}
  try{
    const r=await fetch('https://api.groq.com/openai/v1/models',{headers:{'Authorization':'Bearer '+groqKey}});
    if(r.ok){setAIStatus('connected');notify('✅ Groq Connected!','success');}
    else{setAIStatus('error');notify('❌ Nevažeći API ključ','error');}
  }catch{setAIStatus('offline');notify('📡 Offline mode','info');}
}

function resetGroq(){
  groqKey='';
  save('mb_groq_key','');
  document.getElementById('groq-key-input').value='';
  setAIStatus('offline');
  notify('API resetovan','info');
}

function toggleWakeWord(){
  wakeWordEnabled=!wakeWordEnabled;
  const btn=document.getElementById('wake-word-toggle');
  if(wakeWordEnabled){btn.textContent='ON';btn.style.borderColor='var(--green)';btn.style.color='var(--green)';}
  else{btn.textContent='OFF';btn.style.borderColor='var(--border)';btn.style.color='var(--muted)';}
}

function setAIStatus(s){
  aiStatus=s;
  const colors={connected:'#22d3ee',offline:'#fb923c',error:'#ef4444'};
  const texts={connected:'✅ Groq Connected',offline:'📡 Offline AI Mode',error:'❌ AI Error'};
  const c=colors[s]||colors.offline;
  ['avatar-status','ai-status-dot','ai-chat-dot'].forEach(id=>{
    const el=document.getElementById(id);
    if(el){el.style.background=c;el.style.boxShadow='0 0 8px '+c;}
  });
  ['ai-status-text','ai-chat-status'].forEach(id=>{
    const el=document.getElementById(id);
    if(el)el.textContent=texts[s]||texts.offline;
  });
}

// ===================================================================
// AI CHAT COMMANDS
// ===================================================================
function openAI(){openOverlay('ai-panel');if(chatMessages.length===0)addAIMsg(getGreeting());}

function getGreeting(){
  const greets={friendly:`Zdravo ${userName}! 😊 Kako mogu da pomognem?`,professional:`Poštovani ${userName}, spreman sam za finansijsku analizu.`,funny:`Yo ${userName}! 🎉 Što potrošio danas?`,futuristic:`Sistemska inicijalizacija... 🤖 Zdravo, ${userName}. Spreman za akciju.`};
  return greets[aiPersonality]||greets.futuristic;
}

function addAIMsg(text){
  chatMessages.push({role:'assistant',content:text});
  renderChat();
  speak(text);
}

function renderChat(){
  const area=document.getElementById('chat-area');
  area.innerHTML=chatMessages.map(m=>`
    <div class="chat-msg ${m.role}">
      <div class="chat-bubble ${m.role==='user'?'user':'ai'}">${m.content}</div>
    </div>`).join('');
  area.scrollTop=area.scrollHeight;
}

function sendQuickCmd(cmd){
  document.getElementById('chat-input').value=cmd;
  sendMessage();
}

async function sendMessage(){
  const input=document.getElementById('chat-input');
  const msg=input.value.trim();
  if(!msg)return;
  input.value='';
  chatMessages.push({role:'user',content:msg});
  renderChat();
  
  handleVoiceCmd(msg);
  
  const area=document.getElementById('chat-area');
  const typing=document.createElement('div');
  typing.className='chat-msg';typing.id='typing-indicator';
  typing.innerHTML=`<div class="chat-bubble ai" style="padding:12px 16px"><span class="typing-dot" style="animation-delay:0s"></span><span class="typing-dot" style="animation-delay:0.15s;margin:0 4px"></span><span class="typing-dot" style="animation-delay:0.3s"></span></div>`;
  area.appendChild(typing);area.scrollTop=area.scrollHeight;
  
  const reply=await getAIReply(msg);
  document.getElementById('typing-indicator')?.remove();
  addAIMsg(reply);
}

function handleVoiceCmd(msg){
  const m=msg.toLowerCase();
  if(m.includes('dodaj trošak')||m.includes('dodaj rashod')){setTimeout(()=>openAddTxFromAI('expense'),800);}
  else if(m.includes('dodaj prihod')){setTimeout(()=>openAddTxFromAI('income'),800);}
  else if(m.includes('statistika')||m.includes('grafikon')){setTimeout(()=>{closeOverlay('ai-panel');showPage('stats');},600);}
  else if(m.includes('transakci')){setTimeout(()=>{closeOverlay('ai-panel');showPage('transactions');},600);}
}

async function getAIReply(msg){
  const {income,expense,balance}=calcTotals();
  const sysPrompt=`Ti si AI finansijski asistent za aplikaciju "Moj budžet". Personality: ${aiPersonality}. Ime korisnika: ${userName}. Oslovljavaj ga sa "${userName}". Stanje: Prihodi: ${fmt(income)}, Rashodi: ${fmt(expense)}, Saldo: ${fmt(balance)}. Broj transakcija: ${transactions.length}. Odgovaraj kratko, max 2 rečenice, na srpskom.`;
  
  if(groqKey){
    try{
      const r=await fetch('https://api.groq.com/openai/v1/chat/completions',{
        method:'POST',
        headers:{'Content-Type':'application/json','Authorization':'Bearer '+groqKey},
        body:JSON.stringify({model:aiModel,messages:[{role:'system',content:sysPrompt},{role:'user',content:msg}],max_tokens:150,temperature:0.7}),
      });
      if(r.ok){
        const d=await r.json();
        setAIStatus('connected');
        return d.choices?.[0]?.message?.content||offlineReply(msg);
      }
    }catch{}
    setAIStatus('offline');
  }
  return offlineReply(msg);
}

function offlineReply(msg){
  const {income,expense,balance}=calcTotals();
  const m=msg.toLowerCase();
  if(m.includes('saldo')||m.includes('koliko imam')||m.includes('novca'))return`${userName}, tvoj saldo je ${fmt(balance)}.`;
  if(m.includes('potrošio')||m.includes('rashod'))return`${userName}, ukupni rashodi su ${fmt(expense)}.`;
  if(m.includes('prihod')||m.includes('zaradio'))return`${userName}, ukupni prihodi su ${fmt(income)}.`;
  if(m.includes('statistika')||m.includes('analiza'))return`${userName}, otvaram statistiku za tebe 📊`;
  if(m.includes('savet')||m.includes('štednja'))return`${userName}, preporučujem da smanjite troškove kategorije sa najvećim rashodima 💡`;
  if(m.includes('zdravo')||m.includes('cao'))return getGreeting();
  if(m.includes('hvala'))return`Nema na čemu, ${userName}! 😊`;
  return`${userName}, saldo: ${fmt(balance)}. Ukupno ${transactions.length} transakcija. Šta još trebaš?`;
}

// ===================================================================
// DRAGGABLE AVATAR INITIALIZER
// ===================================================================
(function(){
  const el=document.getElementById('float-avatar');
  if(!el) return;
  let isDragging=false,startX,startY,origX,origY;
  
  function getPos(){
    const s=el.style;
    return{x:parseInt(s.left)||20,y:parseInt(s.top)||420};
  }
  
  el.addEventListener('mousedown',e=>{
    const p=getPos();isDragging=true;startX=e.clientX;startY=e.clientY;origX=p.x;origY=p.y;e.preventDefault();
  });
  el.addEventListener('touchstart',e=>{
    const t=e.touches[0],p=getPos();isDragging=true;startX=t.clientX;startY=t.clientY;origX=p.x;origY=p.y;
  },{passive:true});
  
  window.addEventListener('mousemove',e=>{
    if(!isDragging)return;
    el.style.left=(origX+e.clientX-startX)+'px';
    el.style.top=(origY+e.clientY-startY)+'px';
  });
  window.addEventListener('touchmove',e=>{
    if(!isDragging)return;
    const t=e.touches[0];
    el.style.left=(origX+t.clientX-startX)+'px';
    el.style.top=(origY+t.clientY-startY)+'px';
  },{passive:true});
  
  let didDrag=false;
  const onEnd=()=>{
    const dx=Math.abs(parseInt(el.style.left)-origX);
    const dy=Math.abs(parseInt(el.style.top)-origY);
    didDrag=dx>5||dy>5;
    isDragging=false;
  };
  window.addEventListener('mouseup',onEnd);
  window.addEventListener('touchend',onEnd);
  
  el.addEventListener('click',()=>{if(!didDrag)openAI();});
})();

// ===================================================================
// INITIALIZATION
// ===================================================================
let _initDone = false;
function init(){
  if(_initDone) return;
  _initDone = true;

  applyCSSVars();
  setThemeMode(themeMode);

  if(avatarImg){
    try {
      applyAvatar(avatarImg, true);
    } catch(e){
      avatarImg = null;
    }
  }

  setAIStatus('offline');
  renderHome();
  buildCatGrid();

  setTimeout(()=>{
    const kf = document.getElementById('groq-key-input');
    if(kf) kf.value = groqKey;
    const un = document.getElementById('username-input');
    if(un) un.value = userName;
  }, 150);
}

document.addEventListener('DOMContentLoaded', init);
window.addEventListener('load', init);
