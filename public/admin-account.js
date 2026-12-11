(()=>{'use strict';
let adminStatusState=null,adminData=null,adminView='overview',adminPromoEditId='',adminProductPromoEditId='',adminSalePollTimer=null,adminSaleTitleTimer=null,adminSalePollBusy=false,adminSaleWatcherPrimed=false,adminSaleSoundCtx=null,adminVisualState=null,adminVisualDraft=null,adminVisualPreviewMode='desktop';
const ADMIN_SALE_POLL_MS=30000,ADMIN_SALE_SEEN_KEY='valenza_admin_seen_sales_v1',ADMIN_SALE_ALERTS_KEY='valenza_admin_sale_alerts_v1';
const adminBaseTitle=document.title;
const money=n=>Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot',"'":'&#039;'}[m]));
function adminErrorMessage(err,fallback='Não foi possível concluir agora. Tente novamente.'){
 const raw=String(err?.message||err||'').trim();
 if(!raw)return fallback;
 if(/load failed|failed to fetch|networkerror|network request failed|fetch failed|connection failed/i.test(raw))return 'Não foi possível conectar ao painel VALENZA. Confira sua internet e tente novamente.';
 if(/unexpected token|json|resposta inv[aá]lida|response invalid|stack|internal server/i.test(raw))return fallback;
 return raw.length>220?fallback:raw;
}
const dt=s=>{if(!s)return'—';const d=new Date(String(s).replace(' ','T'));return isNaN(d)?'—':d.toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})};
function css(){
 if(document.getElementById('valenzaAdminCss'))return;
 const st=document.createElement('style');st.id='valenzaAdminCss';st.textContent='.vaLock{max-width:520px;margin:10px auto;background:#fff;border:1px solid #e3ddd6;padding:28px}.vaLock h2{font:30px Georgia,serif;margin:0 0 8px}.vaLock p{font-size:11px;color:#777;line-height:1.6}.vaField{margin:14px 0}.vaField label{display:block;font-size:8px;letter-spacing:1px;font-weight:bold;margin-bottom:5px}.vaField input{width:100%;padding:12px;border:1px solid #d8d1ca}.vaError{display:none;margin-top:12px;padding:10px;background:#fff1f1;border:1px solid #e1bebe;color:#8c4440;font-size:10px}.vaHead{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:18px}.vaHead h2{font:31px Georgia,serif;margin:0}.vaHead p{font-size:10px;color:#888;margin:5px 0 0}.vaTools{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:17px}.vaTools button{border:1px solid #d8d1ca;background:#fff;padding:9px 11px;font-size:8px;font-weight:bold}.vaTools button.active{background:#171513;color:#fff;border-color:#171513}.vaMetrics{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;margin-bottom:16px}.vaMetric{background:#fff;border:1px solid #e7e1da;padding:15px}.vaMetric span{display:block;font-size:8px;color:#857e77;letter-spacing:.8px}.vaMetric b{display:block;font:24px Georgia,serif;margin-top:8px}.vaMetric small{font-size:8px;color:#999}.vaGrid{display:grid;grid-template-columns:1.25fr .75fr;gap:12px}.vaPanel{background:#fff;border:1px solid #e7e1da;padding:16px;overflow:auto}.vaPanel h3{font:20px Georgia,serif;margin:0 0 12px}.vaTable{width:100%;border-collapse:collapse;min-width:650px}.vaTable th{text-align:left;font-size:8px;color:#888;padding:8px;border-bottom:1px solid #ddd}.vaTable td{font-size:10px;padding:9px 8px;border-bottom:1px solid #eee;vertical-align:top}.vaCustomerPhone{display:flex;flex-direction:column;align-items:flex-start;gap:7px;min-width:130px}.vaCustomerNumber{display:block;font-size:12px;font-weight:700;line-height:1.5;white-space:nowrap;color:#171513}.vaCustomerWhatsapp{display:inline-flex!important;align-items:center;justify-content:center;max-width:100%;white-space:normal!important;overflow-wrap:anywhere;text-align:center;font-size:9px!important;padding:7px 9px!important;line-height:1.35}.vaChip{display:inline-block;padding:4px 7px;border-radius:99px;background:#eee;font-size:8px;font-weight:bold}.vaChip.ok{background:#e5f1e9;color:#326746}.vaChip.warn{background:#f6eddc;color:#8a602b}.vaChip.bad{background:#f5e3e1;color:#8b403a}.vaList{display:grid;gap:8px}.vaRow{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid #eee;font-size:10px}.vaSearch{width:100%;padding:10px;border:1px solid #d8d1ca;margin-bottom:12px}.vaOrderTools{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}.vaOrderTools button{border:1px solid #d8d1ca;background:#fff;padding:9px 11px;font-size:8px;font-weight:bold}.vaOrderTools .danger{background:#8b403a;color:#fff;border-color:#8b403a}.vaProtected{font-size:8px;color:#7b7169;line-height:1.35}.vaDeleteOne{border:1px solid #d8b9b5;background:#fff;color:#8b403a;padding:5px 7px;font-size:8px;font-weight:bold}.vaCheck{width:15px;height:15px;accent-color:#171513}.vaConfirmOverlay{position:fixed;inset:0;background:#0009;z-index:99999;display:grid;place-items:center;padding:20px}.vaConfirmCard{width:min(440px,100%);background:#fff;border:1px solid #ded6cf;padding:24px;box-shadow:0 24px 70px #0004}.vaConfirmCard h3{font:24px Georgia,serif;margin:0 0 8px}.vaConfirmCard p{font-size:10px;color:#777;line-height:1.6}.vaConfirmActions{display:flex;gap:8px;margin-top:12px}.vaConfirmActions button{flex:1;padding:11px;border:1px solid #ccc;background:#fff;font-size:9px;font-weight:bold}.vaConfirmActions .danger{background:#8b403a;color:#fff;border-color:#8b403a}.vaEmpty{padding:22px;text-align:center;color:#888;font-size:11px}.vaAnalyticsIntro{margin-bottom:14px;padding:14px 16px;background:#faf8f5;border:1px solid #e7e1da}.vaAnalyticsIntro b{display:block;font:18px Georgia,serif;margin-bottom:5px}.vaAnalyticsIntro span{font-size:9px;color:#777;line-height:1.6}.vaAnalyticsGrid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.vaAnalyticsList{display:grid;gap:0}.vaAnalyticsRow{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid #eee;font-size:10px}.vaAnalyticsRow:last-child{border-bottom:0}.vaAnalyticsRow small{display:block;color:#888;margin-top:2px}.vaAnalyticsValue{text-align:right;white-space:nowrap;font-weight:bold}.vaFunnel{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.vaFunnel div{border:1px solid #e7e1da;background:#faf8f5;padding:12px}.vaFunnel span{display:block;font-size:8px;color:#888}.vaFunnel b{display:block;font:20px Georgia,serif;margin-top:6px}.vaAlertList{display:grid;gap:8px}.vaAlert{border:1px solid #e7e1da;background:#fff;padding:12px 13px;display:flex;justify-content:space-between;gap:12px}.vaAlert.warning{border-left:3px solid #a6783d}.vaAlert.success{border-left:3px solid #48735a}.vaAlert.info{border-left:3px solid #777}.vaAlert b{font-size:10px}.vaAlert p{font-size:9px;color:#777;line-height:1.5;margin:4px 0 0}.vaAlert time{font-size:8px;color:#999;white-space:nowrap}.vaBadge{display:inline-flex;min-width:17px;height:17px;align-items:center;justify-content:center;border-radius:99px;background:#8b403a;color:#fff;font-size:8px;margin-left:5px;padding:0 4px}@media(max-width:850px){.vaMetrics{grid-template-columns:repeat(2,1fr)}.vaGrid,.vaAnalyticsGrid{grid-template-columns:1fr}.vaFunnel{grid-template-columns:repeat(2,1fr)}}';
 document.head.appendChild(st)
}
function nav(show){const b=document.getElementById('ccAdminNav');if(b)b.style.display=show?'block':'none'}
async function status(){
 try{
  const r=await fetch('/api/admin/status?t='+Date.now(),{cache:'no-store',credentials:'same-origin'});
  const d=await r.json().catch(()=>({}));
  if(!r.ok||!d.ok){adminStatusState=null;nav(false);return null}
  adminStatusState=d;nav(true);return d
 }catch{adminStatusState=null;nav(false);return null}
}
window.valenzaAdminRefreshAccess=status;
function main(){return document.getElementById('ccMain')}
function adminSaleAlertCss(){
 if(document.getElementById('valenzaSaleAlertCss'))return;
 const st=document.createElement('style');st.id='valenzaSaleAlertCss';st.textContent='.vaSaleToastWrap{position:fixed;right:18px;bottom:18px;z-index:120000;display:grid;gap:9px;width:min(390px,calc(100vw - 28px))}.vaSaleToast{background:#171513;color:#fff;border:1px solid #463b31;box-shadow:0 18px 55px #0005;padding:15px}.vaSaleToast .eyebrow{color:#cdb69d}.vaSaleToast h4{font:20px Georgia,serif;margin:5px 0 6px}.vaSaleToast p{font-size:10px;line-height:1.55;color:#ddd;margin:0 0 10px}.vaSaleToast small{font-size:8px;color:#aaa}.vaSaleToastActions{display:flex;gap:7px;margin-top:11px}.vaSaleToastActions button{border:1px solid #6f5d4d;background:#fff;color:#171513;padding:8px 10px;font-size:8px;font-weight:bold}.vaSaleToastActions button:last-child{background:transparent;color:#ddd}.vaSaleAlertToggle{border:1px solid #d8d1ca;background:#fff;padding:9px 11px;font-size:8px;font-weight:bold;white-space:nowrap}.vaSaleAlertToggle.on{background:#e5f1e9;color:#326746;border-color:#bdd3c4}.vaSaleAlertToggle.partial{background:#f6eddc;color:#8a602b;border-color:#dfc99d}@media(max-width:700px){.vaSaleToastWrap{right:10px;bottom:10px;width:calc(100vw - 20px)}}';
 document.head.appendChild(st)
}
function adminSeenSaleIds(){
 try{const x=JSON.parse(localStorage.getItem(ADMIN_SALE_SEEN_KEY)||'[]');return Array.isArray(x)?x.map(String).slice(-80):[]}catch{return[]}
}
function rememberAdminSaleIds(ids){
 const merged=[...new Set([...adminSeenSaleIds(),...(ids||[]).map(String).filter(Boolean)])].slice(-80);
 try{localStorage.setItem(ADMIN_SALE_SEEN_KEY,JSON.stringify(merged))}catch{}
}
function adminSaleAlertsEnabled(){try{return localStorage.getItem(ADMIN_SALE_ALERTS_KEY)==='1'}catch{return false}}
function ensureAdminSaleAudio(resume=false){
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
  if(!adminSaleSoundCtx)adminSaleSoundCtx=new AC();
  if(resume&&adminSaleSoundCtx.state==='suspended')adminSaleSoundCtx.resume().catch(()=>{});
  return adminSaleSoundCtx
 }catch{return null}
}
function playAdminSaleSound(){
 if(!adminSaleAlertsEnabled())return;
 try{
  const ctx=ensureAdminSaleAudio(true);if(!ctx||ctx.state==='closed')return;
  const now=ctx.currentTime,g=ctx.createGain();g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.12,now+.015);g.gain.exponentialRampToValueAtTime(.0001,now+.34);g.connect(ctx.destination);
  const o1=ctx.createOscillator(),o2=ctx.createOscillator();o1.type='sine';o2.type='sine';o1.frequency.setValueAtTime(660,now);o2.frequency.setValueAtTime(880,now+.12);o1.connect(g);o2.connect(g);o1.start(now);o1.stop(now+.18);o2.start(now+.12);o2.stop(now+.34)
 }catch{}
}
function stopAdminTitleAlert(){
 if(adminSaleTitleTimer){clearInterval(adminSaleTitleTimer);adminSaleTitleTimer=null}
 document.title=adminBaseTitle
}
function blinkAdminSaleTitle(){
 stopAdminTitleAlert();if(!document.hidden)return;
 let n=0;adminSaleTitleTimer=setInterval(()=>{document.title=n%2?'💰 NOVA VENDA | VALENZA':adminBaseTitle;n++;if(n>=12)stopAdminTitleAlert()},700)
}
function openAdminSaleOrder(){
 try{if(typeof window.openAccount==='function')window.openAccount()}catch{}
 adminView='orders';
 setTimeout(()=>{if(adminStatusState?.authenticated)loadDashboard().catch(()=>{})},80)
}
function showAdminSaleToast(n){
 adminSaleAlertCss();let wrap=document.getElementById('vaSaleToastWrap');
 if(!wrap){wrap=document.createElement('div');wrap.id='vaSaleToastWrap';wrap.className='vaSaleToastWrap';document.body.appendChild(wrap)}
 const card=document.createElement('div');card.className='vaSaleToast';card.innerHTML='<div class="eyebrow">NOVA VENDA VALENZA</div><h4>'+esc(n.title||'Nova compra confirmada')+'</h4><p>'+esc(n.message||'Pagamento confirmado.')+'</p><small>'+dt(n.created_at)+'</small><div class="vaSaleToastActions"><button type="button" class="vaSaleOpen">VER PEDIDO</button><button type="button" class="vaSaleClose">FECHAR</button></div>';
 card.querySelector('.vaSaleOpen').onclick=()=>{card.remove();openAdminSaleOrder()};
 card.querySelector('.vaSaleClose').onclick=()=>card.remove();
 wrap.prepend(card);while(wrap.children.length>3)wrap.lastElementChild.remove();
 setTimeout(()=>card.isConnected&&card.remove(),20000)
}
function showAdminBrowserNotification(n){
 if(!adminSaleAlertsEnabled()||!('Notification'in window)||Notification.permission!=='granted')return;
 try{
  const note=new Notification('💰 Nova venda confirmada | VALENZA',{body:String(n.message||'Pagamento confirmado.'),tag:'valenza-sale-'+String(n.id||''),renotify:true});
  note.onclick=()=>{try{window.focus()}catch{};openAdminSaleOrder();note.close()}
 }catch{}
}
function handleAdminNewSale(n){
 showAdminSaleToast(n);playAdminSaleSound();blinkAdminSaleTitle();showAdminBrowserNotification(n)
}
function updateAdminUnreadBadge(unread){
 if(adminData?.metrics)adminData.metrics.unreadNotifications=Number(unread||0);
 const b=document.querySelector('.vaTools button[data-v="alerts"]');if(!b)return;
 let badge=b.querySelector('.vaBadge');const n=Number(unread||0);
 if(n>0){if(!badge){badge=document.createElement('span');badge.className='vaBadge';b.appendChild(badge)}badge.textContent=String(n)}
 else badge?.remove()
}
function updateSaleAlertButton(){
 const b=document.getElementById('vaSaleAlertToggle');if(!b)return;
 const enabled=adminSaleAlertsEnabled(),hasNotification='Notification'in window,perm=hasNotification?Notification.permission:'unsupported';
 b.classList.toggle('on',enabled&&perm==='granted');b.classList.toggle('partial',enabled&&perm!=='granted');
 b.textContent=!enabled?'ATIVAR AVISOS':(perm==='granted'?'AVISOS ATIVOS':'AVISOS LOCAIS ATIVOS')
}
async function enableAdminSaleAlerts(){
 ensureAdminSaleAudio(true);
 try{localStorage.setItem(ADMIN_SALE_ALERTS_KEY,'1')}catch{}
 if('Notification'in window&&Notification.permission==='default')try{await Notification.requestPermission()}catch{}
 updateSaleAlertButton();
 const msg=('Notification'in window&&Notification.permission==='granted')?'Pop-up, som e notificações do navegador estão ativos.':'Pop-up, som e título da aba estão ativos. As notificações do navegador estão bloqueadas ou indisponíveis.';
 if(typeof window.valenzaNotice==='function')window.valenzaNotice(msg)
}
async function refreshAdminDashboardQuietly(){
 try{
  const r=await fetch('/api/admin/dashboard?t='+Date.now(),{cache:'no-store',credentials:'same-origin'}),d=await r.json().catch(()=>({}));
  if(!r.ok||!d.ok)return false;
  adminData=d;renderDashboard();return true
 }catch{return false}
}
async function pollAdminSaleNotifications(){
 if(adminSalePollBusy||!adminStatusState?.authenticated)return;
 adminSalePollBusy=true;
 try{
  const r=await fetch('/api/admin/notifications/poll?t='+Date.now(),{cache:'no-store',credentials:'same-origin'}),d=await r.json().catch(()=>({}));
  if(r.status===401){stopAdminSaleWatcher();if(adminStatusState)adminStatusState.authenticated=false;return}
  if(!r.ok||!d.ok)return;
  const incoming=Array.isArray(d.notifications)?d.notifications:[],seen=new Set(adminSeenSaleIds()),known=new Set((adminData?.notifications||[]).map(x=>String(x.id))),freshSales=incoming.filter(x=>String(x?.type||'')==='sale'&&x?.id&&!seen.has(String(x.id))).sort((x,y)=>Date.parse(x.created_at||0)-Date.parse(y.created_at||0)),freshOperational=incoming.filter(x=>String(x?.type||'')!=='sale'&&x?.id&&!known.has(String(x.id)));
  rememberAdminSaleIds(incoming.filter(x=>String(x?.type||'')==='sale').map(x=>x.id));
  updateAdminUnreadBadge(d.unread);
  if(adminData){
   const byId=new Map((adminData.notifications||[]).map(x=>[String(x.id),x]));for(const n of incoming)byId.set(String(n.id),n);
   adminData.notifications=[...byId.values()].sort((x,y)=>Date.parse(y.created_at||0)-Date.parse(x.created_at||0)).slice(0,40);
   if(adminData.metrics)adminData.metrics.unreadNotifications=Number(d.unread||0)
  }
  freshSales.forEach(handleAdminNewSale);
  if((freshSales.length||freshOperational.length)&&['overview','alerts','stock'].includes(adminView)){const ok=await refreshAdminDashboardQuietly();if(!ok)renderAdminBody()}
 }catch(e){console.error('VALENZA poll de vendas:',e)}
 finally{adminSalePollBusy=false}
}
function startAdminSaleWatcher(){
 if(!adminStatusState?.authenticated)return;
 if(!adminSaleWatcherPrimed){
  const current=(adminData?.notifications||[]).filter(x=>String(x.type||'')==='sale').map(x=>x.id);rememberAdminSaleIds(current);adminSaleWatcherPrimed=true
 }
 if(!adminSalePollTimer){adminSalePollTimer=setInterval(pollAdminSaleNotifications,ADMIN_SALE_POLL_MS);setTimeout(pollAdminSaleNotifications,1200)}
}
function stopAdminSaleWatcher(){
 if(adminSalePollTimer){clearInterval(adminSalePollTimer);adminSalePollTimer=null}
 adminSalePollBusy=false;adminSaleWatcherPrimed=false;stopAdminTitleAlert()
}

function lockView(mode){
 css();const s=adminStatusState||{},setup=mode==='setup';
 main().innerHTML='<div class="vaLock"><div class="eyebrow">ACESSO RESTRITO</div><h2>'+(setup?'Criar acesso administrativo':'Administração VALENZA')+'</h2><p>'+(setup?'Você já está dentro da sua conta autorizada. Agora crie uma senha exclusiva para a área administrativa. Ela será diferente da senha normal da loja.':'Confirme a senha administrativa para visualizar os dados internos da loja.')+'</p><div class="vaField"><label>USUÁRIO ADMINISTRATIVO</label><input id="vaUser" value="'+esc(s.username||'wesleymartins')+'" autocomplete="username"></div><div class="vaField"><label>'+(setup?'NOVA SENHA ADMINISTRATIVA':'SENHA ADMINISTRATIVA')+'</label><input id="vaPass" type="password" autocomplete="'+(setup?'new-password':'current-password')+'"></div>'+(setup?'<div class="vaField"><label>CONFIRMAR SENHA</label><input id="vaConfirm" type="password" autocomplete="new-password"></div><p>Use pelo menos 12 caracteres. Não use a mesma senha da sua conta comum.</p>':'')+'<button class="ccBtn" id="vaEnter">'+(setup?'CRIAR SENHA E ABRIR PAINEL':'ENTRAR NO PAINEL')+'</button><div class="vaError" id="vaError"></div></div>';
 document.getElementById('vaEnter').onclick=()=>setup?setupAdmin():loginAdmin();
 document.getElementById('vaPass').addEventListener('keydown',e=>{if(e.key==='Enter'&&!setup)loginAdmin()})
}
async function setupAdmin(){
 const box=document.getElementById('vaError');box.style.display='none';
 const body={username:document.getElementById('vaUser').value,password:document.getElementById('vaPass').value,confirmPassword:document.getElementById('vaConfirm').value};
 try{
  const r=await fetch('/api/admin/setup',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify(body)}),d=await r.json().catch(()=>({}));
  if(!r.ok||!d.ok)throw Error(d.error||'Não foi possível criar o acesso administrativo.');
  adminStatusState=d;await loadDashboard();
 }catch(e){box.textContent=adminErrorMessage(e,'Não foi possível criar o acesso administrativo agora. Tente novamente.');box.style.display='block'}
}
async function loginAdmin(){
 if(adminSaleAlertsEnabled())ensureAdminSaleAudio(true);
 const box=document.getElementById('vaError');box.style.display='none';
 try{
  const r=await fetch('/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({username:document.getElementById('vaUser').value,password:document.getElementById('vaPass').value})}),d=await r.json().catch(()=>({}));
  if(!r.ok||!d.ok)throw Error(d.error||'Não foi possível entrar no painel.');
  adminStatusState={...(adminStatusState||{}),authenticated:true,configured:true};await loadDashboard();
 }catch(e){box.textContent=adminErrorMessage(e,'Não foi possível entrar no painel agora. Tente novamente.');box.style.display='block'}
}
async function logoutAdmin(){try{localStorage.removeItem('valenza_analytics_internal_until')}catch{}stopAdminSaleWatcher();await fetch('/api/admin/logout',{method:'POST',credentials:'same-origin'}).catch(()=>{});adminData=null;if(adminStatusState)adminStatusState.authenticated=false;lockView('login')}
async function loadDashboard(){
 const m=main();m.innerHTML='<div class="ccEmpty">Carregando painel administrativo...</div>';
 try{
  const r=await fetch('/api/admin/dashboard?t='+Date.now(),{cache:'no-store',credentials:'same-origin'}),d=await r.json().catch(()=>({}));
  if(!r.ok||!d.ok){if(r.status===401){try{localStorage.removeItem('valenza_analytics_internal_until')}catch{};if(adminStatusState)adminStatusState.authenticated=false;lockView('login');return}throw Error(d.error||'Não foi possível carregar o painel.')}
  try{localStorage.setItem('valenza_analytics_internal_until',String(Date.now()+4*60*60*1000))}catch{}
  try{
   const cr=await fetch('/api/admin/products/catalog?t='+Date.now(),{cache:'no-store',credentials:'same-origin'}),cd=await cr.json().catch(()=>({}));
   if(cr.ok&&cd.ok&&Array.isArray(cd.products)&&typeof CATALOG!=='undefined'&&Array.isArray(CATALOG)){
    for(const raw of cd.products){
     const id=String(raw?.id||'').trim();if(!id)continue;
     let p=CATALOG.find(x=>String(x.id)===id);
     const normalized={...raw,price:Number(raw.price||0),basePrice:Number(raw.price||0),regularPrice:Number(raw.price||0),sourcePrice:Number(raw.price||0),pix:Number(raw.price||0)*.95,stock:Number(raw.stock||0),weight:Number(raw.weight||.6),length:Number(raw.length||20),height:Number(raw.height||12),width:Number(raw.width||16),offer:raw.offer!==false,featured:raw.featured===true,active:raw.active!==false};
     if(p)Object.assign(p,normalized);else CATALOG.push({id,name:String(raw.name||id),brand:String(raw.brand||''),type:String(raw.type||'Perfume'),cat:String(raw.cat||'unissex'),collection:String(raw.collection||'arabes'),gtin:String(raw.gtin||''),img:String(raw.img||''),desc:String(raw.desc||''),details:String(raw.details||''),...normalized})
    }
   }
  }catch(e){console.error('VALENZA catálogo admin:',e)}
  adminData=d;renderDashboard();
 }catch(e){m.innerHTML='<div class="ccEmpty">'+esc(adminErrorMessage(e,'Não foi possível carregar o painel administrativo agora. Tente novamente.'))+'<br><br><button class="ccBtn" onclick="loadDashboard()">TENTAR NOVAMENTE</button></div>'}
}
function chip(s){const v=String(s||'');let c='';if(v==='Pago')c='ok';else if(v==='Aguardando pagamento'||v==='Processando')c='warn';else if(['Pagamento recusado','Cancelado','Expirado'].includes(v))c='bad';return '<span class="vaChip '+c+'">'+esc(v||'—')+'</span>'}
function renderDashboard(){
 css();const d=adminData,m=d.metrics||{};
 main().innerHTML='<div class="vaHead"><div><div class="eyebrow">PAINEL PRIVADO</div><h2>Administração VALENZA</h2><p>Atualizado em '+dt(d.generatedAt)+'</p></div><div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap;justify-content:flex-end"><button class="vaSaleAlertToggle" id="vaSaleAlertToggle">ATIVAR AVISOS</button><button class="ccBtn" id="vaAdminPassword">ALTERAR SENHA ADMIN</button><button class="ccBtn" id="vaLogout">SAIR DO ADMIN</button></div></div><div class="vaTools"><button data-v="overview">RESUMO</button><button data-v="events">EVENTOS</button><button data-v="alerts">ALERTAS'+(Number(m.unreadNotifications||0)?'<span class="vaBadge">'+Number(m.unreadNotifications||0)+'</span>':'')+'</button><button data-v="opportunities">OPORTUNIDADES'+(Number(m.opportunityCandidates||0)?'<span class="vaBadge">'+Number(m.opportunityCandidates||0)+'</span>':'')+'</button><button data-v="finance">FINANCEIRO</button><button data-v="report">RELATÓRIO</button><button data-v="emails">E-MAILS</button><button data-v="shipping">ENVIOS</button><button data-v="orders">PEDIDOS</button><button data-v="customers">CLIENTES</button><button data-v="stock">ESTOQUE</button><button data-v="visual">VISUAL DA LOJA</button><button data-v="products">PRODUTOS</button><button data-v="prices">PREÇOS</button><button data-v="promotions">PROMOÇÕES</button><button data-v="system">SISTEMA</button><button data-v="analytics">ANALYTICS</button></div><div id="vaBody"></div>';
 document.getElementById('vaLogout').onclick=logoutAdmin;
 const passBtn=document.getElementById('vaAdminPassword');if(passBtn)passBtn.onclick=()=>{adminView='system';renderAdminBody();setTimeout(()=>document.getElementById('vaAdminSecurity')?.scrollIntoView({behavior:'smooth',block:'start'}),50)};
 const saleToggle=document.getElementById('vaSaleAlertToggle');if(saleToggle)saleToggle.onclick=enableAdminSaleAlerts;updateSaleAlertButton();
 document.querySelectorAll('.vaTools button').forEach(b=>b.onclick=()=>{adminView=b.dataset.v;renderAdminBody()});renderAdminBody();startAdminSaleWatcher();
}
function orderTable(rows,manage=false){
 const list=rows||[];
 if(!list.length)return '<div class="vaEmpty">Nenhum pedido registrado.</div>';
 const head=manage?'<th></th><th>PEDIDO</th><th>CLIENTE</th><th>STATUS</th><th>PAGAMENTO</th><th>ENVIO</th><th>VALOR</th><th>AÇÃO</th><th>DATA</th>':'<th>PEDIDO</th><th>CLIENTE</th><th>STATUS</th><th>PAGAMENTO</th><th>VALOR</th><th>DATA</th>';
 const body=list.map(o=>{
  const ship=String(o.shipping_id||o.barcode||o.tracking_code||'').trim()?'<span class="vaChip ok">ENVIOECOM</span>':(o.lock_state?'<span class="vaChip warn">PREPARANDO</span>':'—');
  if(!manage)return '<tr><td><b>VALENZA-'+esc(String(o.order_number||o.id||'').slice(-8).toUpperCase())+'</b></td><td>'+esc(o.customer_name||'—')+'<br><small>'+esc(o.email||'')+'</small></td><td>'+chip(o.status)+'</td><td>'+esc(String(o.method||'—').toUpperCase())+(Number(o.installments)>1?' · '+Number(o.installments)+'x':'')+'</td><td><b>'+money(o.total)+'</b></td><td>'+dt(o.created_at)+'</td></tr>';
  const selectable=!!o.delete_allowed,check=selectable?'<input class="vaCheck vaDeleteOrder" type="checkbox" value="'+esc(o.id)+'" aria-label="Selecionar pedido">':'';
  const action=selectable?'<button class="vaDeleteOne" data-delete-one="'+esc(o.id)+'">APAGAR</button>':'<div class="vaProtected"><b>PROTEGIDO</b><br>'+esc(o.delete_reason||'Não pode ser apagado')+'</div>';
  const testTag=o.is_test_account?'<span class="vaChip warn">SUA CONTA / TESTE</span>':'<span class="vaChip ok">CLIENTE REAL</span>';
  return '<tr><td>'+check+'</td><td><b>VALENZA-'+esc(String(o.order_number||o.id||'').slice(-8).toUpperCase())+'</b><br>'+testTag+'</td><td>'+esc(o.customer_name||'—')+'<br><small>'+esc(o.email||'')+'</small></td><td>'+chip(o.status)+'</td><td>'+esc(String(o.method||'—').toUpperCase())+(Number(o.installments)>1?' · '+Number(o.installments)+'x':'')+'</td><td>'+ship+'</td><td><b>'+money(o.total)+'</b></td><td>'+action+'</td><td>'+dt(o.created_at)+'</td></tr>';
 }).join('');
 return '<div style="overflow:auto"><table class="vaTable"><thead><tr>'+head+'</tr></thead><tbody>'+body+'</tbody></table></div>';
}
function selectedTestOrderIds(){return [...document.querySelectorAll('.vaDeleteOrder:checked')].map(x=>x.value)}
function selectAllDeletableOrders(){
 const boxes=[...document.querySelectorAll('.vaDeleteOrder')],all=boxes.length&&boxes.every(x=>x.checked);boxes.forEach(x=>x.checked=!all);
 const b=document.getElementById('vaSelectAll');if(b)b.textContent=!all?'DESMARCAR TODOS':'SELECIONAR APAGÁVEIS';
}
function closeAdminDeleteConfirm(){document.getElementById('vaConfirmOverlay')?.remove()}
function openAdminDeleteConfirm(ids){
 const clean=[...new Set((ids||[]).map(String).filter(Boolean))];if(!clean.length)return;
 closeAdminDeleteConfirm();
 const ov=document.createElement('div');ov.id='vaConfirmOverlay';ov.className='vaConfirmOverlay';
 ov.innerHTML='<div class="vaConfirmCard"><div class="eyebrow">AÇÃO DE SEGURANÇA</div><h3>Apagar '+clean.length+' pedido(s) de teste?</h3><p>Somente pedidos da sua própria conta e sem postagem EnvioEcom podem passar. Vendas de clientes, pagamentos ainda ativos e qualquer postagem criada ficam travados no servidor. Antes de apagar, o sistema arquiva uma cópia interna de segurança.</p><label style="display:block;font-size:8px;letter-spacing:1px;font-weight:bold;margin:12px 0 5px">DIGITE APAGAR</label><input class="vaSearch" id="vaDeleteConfirmText" placeholder="APAGAR" autocomplete="off"><div id="vaDeleteConfirmMsg" style="font-size:10px;color:#8b403a"></div><div class="vaConfirmActions"><button type="button" id="vaDeleteCancel">CANCELAR</button><button type="button" class="danger" id="vaDeleteConfirmBtn">APAGAR TESTES</button></div></div>';
 document.body.appendChild(ov);
 document.getElementById('vaDeleteCancel').onclick=closeAdminDeleteConfirm;
 document.getElementById('vaDeleteConfirmBtn').onclick=()=>deleteTestOrders(clean);
 setTimeout(()=>document.getElementById('vaDeleteConfirmText')?.focus(),50);
}
async function deleteTestOrders(ids){
 const txt=document.getElementById('vaDeleteConfirmText'),msg=document.getElementById('vaDeleteConfirmMsg'),btn=document.getElementById('vaDeleteConfirmBtn');
 if(!txt||txt.value.trim().toUpperCase()!=='APAGAR'){if(msg)msg.textContent='Digite APAGAR para confirmar.';return}
 if(btn){btn.disabled=true;btn.textContent='APAGANDO...'}if(msg)msg.textContent='';
 try{
  const r=await fetch('/api/admin/orders/delete-tests',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({orderIds:ids,confirm:'APAGAR'})}),d=await r.json().catch(()=>({}));
  if(!r.ok||!d.ok){
   const blocked=Array.isArray(d.blocked)&&d.blocked.length?' '+d.blocked.map(x=>'VALENZA-'+String(x.orderNumber||x.id||'').slice(-8).toUpperCase()+': '+x.reason).join(' | '):'';
   throw Error((d.error||'Não foi possível apagar os pedidos.')+blocked);
  }
  closeAdminDeleteConfirm();
  if(typeof window.fetchClientData==='function')await window.fetchClientData().catch(()=>{});
  await loadDashboard();adminView='orders';renderAdminBody();
  const notice=(d.message||'Pedidos removidos.')+(Number(d.restoredUnits||0)>0?' Estoque devolvido: '+Number(d.restoredUnits)+' unidade(s).':'');
  if(typeof window.valenzaNotice==='function')window.valenzaNotice(notice);else alert(notice);
 }catch(e){
  if(msg)msg.textContent=adminErrorMessage(e,'Não foi possível apagar os pedidos agora. Tente novamente.');
  if(btn){btn.disabled=false;btn.textContent='APAGAR TESTES'}
 }
}
async function grantAdminMember(email,name){
 if(!confirm('Ativar acesso administrativo para '+String(name||'este cliente')+'?'))return;
 try{
  const r=await fetch('/api/admin/members/grant',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({email})}),d=await r.json().catch(()=>({}));
  if(!r.ok||!d.ok)throw Error(d.error||'Não foi possível ativar o administrador.');
  await loadDashboard();
  if(typeof window.valenzaNotice==='function')window.valenzaNotice(d.message||'Acesso administrativo ativado.');
 }catch(e){
  if(typeof window.valenzaNotice==='function')window.valenzaNotice(adminErrorMessage(e,'Não foi possível ativar o administrador agora.'));else alert(adminErrorMessage(e))
 }
}
function fullProductEditorCss(){
 if(document.getElementById('valenzaFullProductCss'))return;
 const st=document.createElement('style');st.id='valenzaFullProductCss';st.textContent='.vpeOverlay{position:fixed;inset:0;z-index:130000;background:#171513cc;padding:18px;overflow:auto}.vpeCard{max-width:1040px;margin:0 auto;background:#fbfaf8;border:1px solid #d9d0c8;box-shadow:0 24px 80px #0006}.vpeHead{position:sticky;top:0;z-index:2;background:#171513;color:#fff;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px}.vpeHead h3{font:26px Georgia,serif;margin:0}.vpeClose{border:1px solid #5c5249;background:transparent;color:#fff;font-size:22px;width:40px;height:40px}.vpeBody{padding:20px}.vpeGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.vpeField{display:grid;gap:5px}.vpeField.wide{grid-column:1/-1}.vpeField label{font-size:8px;font-weight:bold;letter-spacing:1px;color:#685f58}.vpeField input,.vpeField select,.vpeField textarea{width:100%;padding:11px;border:1px solid #d8d1ca;background:#fff;color:#171513;font:12px Arial}.vpeField textarea{min-height:92px;resize:vertical}.vpeChecks{grid-column:1/-1;display:flex;gap:14px;flex-wrap:wrap;padding:12px;border:1px solid #e2d8ce;background:#fff}.vpeChecks label{font-size:10px;display:flex;gap:6px;align-items:center}.vpeImageBox{grid-column:1/-1;display:grid;grid-template-columns:180px 1fr;gap:14px;align-items:center;padding:14px;border:1px solid #e2d8ce;background:#fff}.vpeImageBox img{width:180px;height:180px;object-fit:contain;background:#fff;border:1px solid #eee}.vpeActions{position:sticky;bottom:0;display:flex;gap:8px;flex-wrap:wrap;padding:14px 20px;background:#fff;border-top:1px solid #ddd}.vpeActions button{padding:12px 15px;border:1px solid #171513;background:#171513;color:#fff;font-size:9px;font-weight:bold}.vpeActions .secondary{background:#fff;color:#171513}.vpeMsg{font-size:10px;line-height:1.5;color:#765;flex:1 1 100%}.vpeHelp{grid-column:1/-1;font-size:9px;line-height:1.6;color:#777;background:#f4f0eb;padding:12px;border-left:3px solid #8a735f}@media(max-width:700px){.vpeOverlay{padding:0}.vpeCard{min-height:100%;border:0}.vpeHead{padding:12px 14px}.vpeHead h3{font-size:21px}.vpeBody{padding:14px}.vpeGrid{grid-template-columns:1fr}.vpeField.wide,.vpeChecks,.vpeImageBox{grid-column:1}.vpeImageBox{grid-template-columns:92px 1fr}.vpeImageBox img{width:92px;height:92px}.vpeActions{padding:12px 14px}.vpeActions button{flex:1 1 45%}}';
 document.head.appendChild(st)
}
async function adminEditableCatalog(){
 const r=await fetch('/api/admin/products/catalog?t='+Date.now(),{cache:'no-store',credentials:'same-origin'}),d=await r.json().catch(()=>({}));
 if(!r.ok||!d.ok)throw Error(d.error||'Não foi possível carregar os dados editáveis.');
 return Array.isArray(d.products)?d.products:[]
}
function adminProductBase(id){
 try{return CATALOG.find(x=>String(x.id)===String(id))||null}catch{return null}
}
function adminNum(v,fallback=''){const n=Number(v);return Number.isFinite(n)?String(n):fallback}
function adminEditorValue(v){return String(v??'')}
async function adminCompressProductImage(file){
 if(!file||!/^image\/(jpeg|png|webp)$/i.test(file.type||''))throw Error('Escolha uma foto JPG, PNG ou WebP.');
 if(file.size>12*1024*1024)throw Error('A foto original é grande demais. Escolha uma imagem de até 12 MB.');
 const url=URL.createObjectURL(file);
 try{
  const img=await new Promise((resolve,reject)=>{const el=new Image();el.onload=()=>resolve(el);el.onerror=()=>reject(Error('Não foi possível abrir a imagem.'));el.src=url});
  const max=1200,scale=Math.min(1,max/Math.max(img.naturalWidth||img.width,img.naturalHeight||img.height)),w=Math.max(1,Math.round((img.naturalWidth||img.width)*scale)),h=Math.max(1,Math.round((img.naturalHeight||img.height)*scale)),canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d',{alpha:true});ctx.drawImage(img,0,0,w,h);
  let data=canvas.toDataURL('image/webp',.84);if(!/^data:image\/webp/.test(data))data=canvas.toDataURL('image/jpeg',.84);
  if(data.length>1600000){const max2=900,s2=Math.min(1,max2/Math.max(w,h)),c2=document.createElement('canvas');c2.width=Math.max(1,Math.round(w*s2));c2.height=Math.max(1,Math.round(h*s2));c2.getContext('2d').drawImage(canvas,0,0,c2.width,c2.height);data=c2.toDataURL('image/webp',.78)}
  if(data.length>1600000)throw Error('A foto ainda ficou grande demais depois da otimização. Escolha outra imagem.');
  return data
 }finally{URL.revokeObjectURL(url)}
}
async function openFullProductEditor(id='',opts={}){
 fullProductEditorCss();
 const isNew=opts.isNew===true,duplicate=opts.duplicate===true,source=adminProductBase(id),editable=(await adminEditableCatalog()).find(x=>String(x.id)===String(id))||{},base={...(source||{}),...editable};
 const defaults={cat:'unissex',collection:'arabes',type:'EDP · 100ml',price:0,stock:100,unitCost:'',weight:.6,length:20,height:12,width:16,offer:true,featured:false,published:true,active:true};
 const x={...defaults,...base};if(duplicate){x.id='';x.name=(base.name?'Cópia de '+base.name:'');x.gtin='';x.published=false;x.active=false}
 const ov=document.createElement('div');ov.className='vpeOverlay';ov.id='valenzaProductEditor';
 const currentImg=String(x.img||'');
 ov.innerHTML='<div class="vpeCard"><div class="vpeHead"><div><div class="eyebrow">ETAPA 1 · PRODUTOS</div><h3>'+(isNew||duplicate?'Novo produto':'Editar produto completo')+'</h3></div><button class="vpeClose" type="button" aria-label="Fechar">×</button></div><div class="vpeBody"><div class="vpeGrid">'+
 '<div class="vpeField"><label>CÓDIGO / SLUG</label><input id="vpeId" value="'+esc(duplicate?'':(x.id||id))+'" '+(!isNew&&!duplicate?'readonly':'')+' placeholder="ex.: novo-perfume"></div>'+
 '<div class="vpeField"><label>NOME</label><input id="vpeName" value="'+esc(x.name||'')+'"></div>'+
 '<div class="vpeField"><label>MARCA</label><input id="vpeBrand" value="'+esc(x.brand||'')+'"></div>'+
 '<div class="vpeField"><label>APRESENTAÇÃO / TIPO</label><input id="vpeType" value="'+esc(x.type||'')+'" placeholder="EDP · 100ml"></div>'+
 '<div class="vpeField"><label>CATEGORIA</label><select id="vpeCat"><option value="feminino">Feminino</option><option value="masculino">Masculino</option><option value="unissex">Unissex</option></select></div>'+
 '<div class="vpeField"><label>COLEÇÃO</label><select id="vpeCollection"><option value="arabes">Perfumes Árabes</option><option value="designer">Perfumes Designer</option><option value="decants">Decants</option></select></div>'+
 '<div class="vpeField"><label>GTIN / EAN</label><input id="vpeGtin" inputmode="numeric" value="'+esc(x.gtin||'')+'" placeholder="Somente números"></div>'+
 '<div class="vpeField"><label>ORDEM DE EXIBIÇÃO</label><input id="vpeSort" inputmode="numeric" value="'+esc(x.sortOrder??'')+'" placeholder="Opcional"></div>'+
 '<div class="vpeField"><label>PREÇO DE VENDA</label><input id="vpePrice" inputmode="decimal" value="'+esc(adminNum(x.price))+'"></div>'+
 '<div class="vpeField"><label>CUSTO UNITÁRIO'+(x.costEstimated?' (ESTIMADO PY — CONFERIR)':'')+'</label><input id="vpeCost" inputmode="decimal" value="'+esc(x.unitCost??x.cost??'')+'" placeholder="Opcional"></div>'+
 '<div class="vpeField"><label>ESTOQUE</label><input id="vpeStock" inputmode="numeric" value="'+esc(adminNum(x.stock,100))+'"></div>'+
 '<div class="vpeField"><label>PESO (KG)</label><input id="vpeWeight" inputmode="decimal" value="'+esc(adminNum(x.weight,.6))+'"></div>'+
 '<div class="vpeField"><label>COMPRIMENTO (CM)</label><input id="vpeLength" inputmode="decimal" value="'+esc(adminNum(x.length,20))+'"></div>'+
 '<div class="vpeField"><label>ALTURA (CM)</label><input id="vpeHeight" inputmode="decimal" value="'+esc(adminNum(x.height,12))+'"></div>'+
 '<div class="vpeField"><label>LARGURA (CM)</label><input id="vpeWidth" inputmode="decimal" value="'+esc(adminNum(x.width,16))+'"></div>'+
 '<div class="vpeField wide"><label>DESCRIÇÃO CURTA</label><textarea id="vpeDesc">'+esc(x.desc||'')+'</textarea></div>'+
 '<div class="vpeField wide"><label>DESCRIÇÃO COMPLETA</label><textarea id="vpeLong">'+esc(x.longDescription||'')+'</textarea></div>'+
 '<div class="vpeField"><label>NOTAS DE TOPO</label><textarea id="vpeTop">'+esc(x.notesTop||'')+'</textarea></div>'+
 '<div class="vpeField"><label>NOTAS DE CORPO</label><textarea id="vpeHeart">'+esc(x.notesHeart||'')+'</textarea></div>'+
 '<div class="vpeField wide"><label>NOTAS DE FUNDO</label><textarea id="vpeBase">'+esc(x.notesBase||'')+'</textarea></div>'+
 '<div class="vpeField"><label>TÍTULO SEO</label><input id="vpeSeoTitle" value="'+esc(x.seoTitle||'')+'" placeholder="Opcional"></div>'+
 '<div class="vpeField"><label>DESCRIÇÃO SEO</label><input id="vpeSeoDescription" value="'+esc(x.seoDescription||'')+'" placeholder="Opcional"></div>'+
 '<div class="vpeImageBox"><img id="vpePreview" src="'+esc(currentImg)+'" alt="Prévia" onerror="this.removeAttribute(\'src\')"><div><div class="vpeField"><label>FOTO DO PRODUTO</label><input id="vpeFile" type="file" accept="image/jpeg,image/png,image/webp"></div><div class="vpeField"><label>OU URL HTTPS DA FOTO</label><input id="vpeImg" value="'+esc(currentImg)+'" placeholder="https://..."></div><p style="font-size:9px;color:#777;line-height:1.5">Fotos enviadas pelo celular são reduzidas automaticamente antes de salvar.</p></div></div>'+
 '<div class="vpeChecks"><label><input id="vpePublished" type="checkbox" '+(x.published!==false?'checked':'')+'> Publicado</label><label><input id="vpeActive" type="checkbox" '+(x.active!==false?'checked':'')+'> Ativo</label><label><input id="vpeOffer" type="checkbox" '+(x.offer!==false?'checked':'')+'> Vendável (carrinho, checkout e Google)</label><label><input id="vpeFeatured" type="checkbox" '+(x.featured===true?'checked':'')+'> Destaque na Home</label></div>'+
 '<div class="vpeHelp"><b>SEGURANÇA:</b> preço, estoque e dados de frete continuam validados pelo servidor. Alterações entram no histórico administrativo. Produto novo só entra na loja depois de estar publicado e ativo.</div>'+
 '</div></div><div class="vpeActions"><button type="button" id="vpeSave">SALVAR PRODUTO</button>'+(!isNew&&!duplicate?'<button type="button" class="secondary" id="vpeDuplicate">DUPLICAR</button>':'')+'<button type="button" class="secondary" id="vpeCancel">CANCELAR</button><div class="vpeMsg" id="vpeMsg"></div></div></div>';
 document.body.appendChild(ov);document.body.style.overflow='hidden';
 const close=()=>{ov.remove();document.body.style.overflow=''};ov.querySelector('.vpeClose').onclick=close;ov.querySelector('#vpeCancel').onclick=close;
 const catEl=ov.querySelector('#vpeCat'),colEl=ov.querySelector('#vpeCollection');catEl.value=['feminino','masculino','unissex'].includes(String(x.cat))?String(x.cat):'unissex';if([...colEl.options].some(o=>o.value===String(x.collection)))colEl.value=String(x.collection);
 const imgInput=ov.querySelector('#vpeImg'),preview=ov.querySelector('#vpePreview'),fileInput=ov.querySelector('#vpeFile');imgInput.oninput=()=>{preview.src=imgInput.value.trim()};
 fileInput.onchange=()=>{const f=fileInput.files?.[0];if(f)preview.src=URL.createObjectURL(f)};
 const payload=()=>({productId:ov.querySelector('#vpeId').value.trim(),isNew:isNew||duplicate,name:ov.querySelector('#vpeName').value.trim(),brand:ov.querySelector('#vpeBrand').value.trim(),type:ov.querySelector('#vpeType').value.trim(),cat:catEl.value,collection:colEl.value,gtin:ov.querySelector('#vpeGtin').value.trim(),sortOrder:ov.querySelector('#vpeSort').value.trim(),price:ov.querySelector('#vpePrice').value.replace(',','.'),unitCost:ov.querySelector('#vpeCost').value.trim().replace(',','.'),stock:Number(ov.querySelector('#vpeStock').value),weight:ov.querySelector('#vpeWeight').value.replace(',','.'),length:ov.querySelector('#vpeLength').value.replace(',','.'),height:ov.querySelector('#vpeHeight').value.replace(',','.'),width:ov.querySelector('#vpeWidth').value.replace(',','.'),desc:ov.querySelector('#vpeDesc').value.trim(),longDescription:ov.querySelector('#vpeLong').value.trim(),notesTop:ov.querySelector('#vpeTop').value.trim(),notesHeart:ov.querySelector('#vpeHeart').value.trim(),notesBase:ov.querySelector('#vpeBase').value.trim(),seoTitle:ov.querySelector('#vpeSeoTitle').value.trim(),seoDescription:ov.querySelector('#vpeSeoDescription').value.trim(),img:imgInput.value.trim(),published:ov.querySelector('#vpePublished').checked,active:ov.querySelector('#vpeActive').checked,offer:ov.querySelector('#vpeOffer').checked,featured:ov.querySelector('#vpeFeatured').checked});
 const saveRequest=async data=>{const r=await fetch('/api/admin/products/save',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}),j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw Error(j.error||'Não foi possível salvar o produto.');return j};
 ov.querySelector('#vpeSave').onclick=async()=>{const btn=ov.querySelector('#vpeSave'),msg=ov.querySelector('#vpeMsg'),wanted=payload(),file=fileInput.files?.[0];btn.disabled=true;msg.textContent='Validando produto...';try{
   if((wanted.isNew)&&wanted.published&&!wanted.img&&!file)throw Error('Adicione uma foto antes de publicar o produto.');
   const wantedGtin=String(wanted.gtin||'').replace(/\D/g,'');if(wantedGtin){const duplicate=CATALOG.find(q=>String(q.id)!==String(wanted.productId||'')&&String(q.gtin||'').replace(/\D/g,'')===wantedGtin);if(duplicate)throw Error('Este GTIN/EAN já está cadastrado em '+String(duplicate.name||duplicate.id)+'.')}
   let saved,working={...wanted};
   if(wanted.isNew&&file&&!wanted.img){working={...working,published:false,active:false};saved=await saveRequest(working);working.productId=saved.product.id;working.isNew=false}
   if(file){msg.textContent='Otimizando e enviando a foto...';const dataUrl=await adminCompressProductImage(file),imageRes=await fetch('/api/admin/products/image',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({productId:working.productId||wanted.productId,dataUrl})}),imageData=await imageRes.json().catch(()=>({}));if(!imageRes.ok||!imageData.ok)throw Error(imageData.error||'Não foi possível salvar a foto.');working.img=imageData.imageUrl}
   msg.textContent='Salvando e sincronizando a loja...';saved=await saveRequest({...working,published:wanted.published,active:wanted.active,isNew:working.isNew===true});if(typeof window.refreshProductPromotions==='function')await window.refreshProductPromotions({redraw:true});await loadDashboard();adminView='products';renderAdminBody();close();if(typeof window.valenzaNotice==='function')window.valenzaNotice(saved.message||'Produto salvo com sucesso.')
  }catch(e){btn.disabled=false;msg.textContent=adminErrorMessage(e,'Não foi possível salvar o produto agora.')}
 };
 const dup=ov.querySelector('#vpeDuplicate');if(dup)dup.onclick=()=>{close();openFullProductEditor(id,{isNew:true,duplicate:true}).catch(e=>window.valenzaNotice?.(adminErrorMessage(e)))}
}

const VALENZA_COLOR_PALETTE=[
 {name:'Preto VALENZA',hex:'#171513'},{name:'Bronze VALENZA',hex:'#8A735F'},{name:'Dourado VALENZA',hex:'#8F7241'},
 {name:'Creme VALENZA',hex:'#FBFAF8'},{name:'Creme quente',hex:'#FFFDF7'},{name:'Bege claro VALENZA',hex:'#E7E1DA'},
 {name:'Bege médio',hex:'#D8D1CA'},{name:'Marrom escuro',hex:'#241F1B'},{name:'Vinho',hex:'#8B403A'},
 {name:'Branco',hex:'#FFFFFF'},{name:'Preto puro',hex:'#000000'}
];
function visualHex(value,fallback='#171513'){const x=String(value||'').trim().toUpperCase();return /^#[0-9A-F]{6}$/.test(x)?x:fallback}
function visualPaletteName(value){const hex=visualHex(value,'');return VALENZA_COLOR_PALETTE.find(x=>x.hex===hex)?.name||'Cor personalizada'}
function visualColorControl(id,label,value){
 const hex=visualHex(value,'#171513'),known=VALENZA_COLOR_PALETTE.some(x=>x.hex===hex),options=VALENZA_COLOR_PALETTE.map(x=>'<option value="'+x.hex+'" '+(x.hex===hex?'selected':'')+'>'+esc(x.name)+' · '+x.hex+'</option>').join('');
 return '<div class="vvField full vvColorField"><label>'+esc(label)+'</label><select id="'+id+'Preset"><option value="" '+(!known?'selected':'')+'>Cor personalizada · digite o HEX</option>'+options+'</select><div class="vvColorLine"><input id="'+id+'Picker" type="color" value="'+hex.toLowerCase()+'" aria-label="'+esc(label)+'"><input id="'+id+'" class="vvHexInput" maxlength="7" spellcheck="false" value="'+hex+'" inputmode="text" aria-label="'+esc(label)+' em hexadecimal"></div><div class="vvColorName" id="'+id+'Name">'+esc(visualPaletteName(hex))+' · '+hex+'</div></div>'
}
function bindVisualColor(id,sync){
 const hex=document.getElementById(id),picker=document.getElementById(id+'Picker'),preset=document.getElementById(id+'Preset'),name=document.getElementById(id+'Name');if(!hex||!picker||!preset)return;
 const apply=(value)=>{const v=visualHex(value,visualHex(hex.value,'#171513'));hex.value=v;picker.value=v.toLowerCase();preset.value=VALENZA_COLOR_PALETTE.some(x=>x.hex===v)?v:'';if(name)name.textContent=visualPaletteName(v)+' · '+v;if(sync)sync()};
 preset.onchange=()=>{if(preset.value)apply(preset.value)};
 picker.oninput=()=>apply(picker.value);
 hex.oninput=()=>{let v=String(hex.value||'').trim().toUpperCase();if(v&&!v.startsWith('#'))v='#'+v;if(/^#[0-9A-F]{6}$/.test(v))apply(v);else if(name)name.textContent='Digite um HEX válido, ex.: #FBFAF8'};
 hex.onblur=()=>apply(hex.value)
}
function visualConfirmDialog({eyebrow='CENTRAL VISUAL',title='Confirmar alteração?',message='',confirmLabel='CONFIRMAR',cancelLabel='CANCELAR',danger=false}={}){
 return new Promise(resolve=>{
  document.getElementById('vvConfirmOverlay')?.remove();
  const ov=document.createElement('div');ov.id='vvConfirmOverlay';ov.className='vvConfirmOverlay';
  ov.innerHTML='<div class="vvConfirmCard" role="dialog" aria-modal="true" aria-labelledby="vvConfirmTitle"><div class="vvConfirmBrand">VALENZA</div><div class="vvConfirmEyebrow">'+esc(eyebrow)+'</div><h3 id="vvConfirmTitle">'+esc(title)+'</h3><p>'+esc(message)+'</p><div class="vvConfirmActions"><button type="button" id="vvConfirmCancel">'+esc(cancelLabel)+'</button><button type="button" id="vvConfirmOk" class="'+(danger?'danger':'primary')+'">'+esc(confirmLabel)+'</button></div></div>';
  const finish=value=>{if(!ov.isConnected)return;ov.remove();resolve(value)};
  ov.addEventListener('click',e=>{if(e.target===ov)finish(false)});
  document.body.appendChild(ov);
  document.getElementById('vvConfirmCancel').onclick=()=>finish(false);
  document.getElementById('vvConfirmOk').onclick=()=>finish(true);
  setTimeout(()=>document.getElementById('vvConfirmOk')?.focus(),50)
 })
}
function visualAdminCss(){
 if(document.getElementById('valenzaVisualAdminCss'))return;
 const st=document.createElement('style');st.id='valenzaVisualAdminCss';st.textContent=
 '.vvTop{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap;margin-bottom:12px}.vvStatus{font-size:9px;color:#6f675f;line-height:1.5}.vvActions{display:flex;gap:7px;flex-wrap:wrap}.vvActions button{border:1px solid #d8d1ca;background:#fff;padding:10px 12px;font-size:8px;font-weight:bold}.vvActions .publish{background:#171513;color:#fff;border-color:#171513}.vvActions .danger{color:#8b403a}.vvGrid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.vvFields{display:grid;grid-template-columns:1fr 1fr;gap:9px}.vvField{display:grid;gap:5px}.vvField.full{grid-column:1/-1}.vvField label{font-size:8px;font-weight:bold;letter-spacing:.8px;color:#6f675f}.vvField input,.vvField textarea,.vvField select{width:100%;padding:10px;border:1px solid #d8d1ca;background:#fff;font:10px Arial}.vvColorField{padding:10px;border:1px solid #e1dbd4;background:#faf8f5}.vvColorLine{display:grid;grid-template-columns:54px 1fr;gap:8px;align-items:center}.vvColorLine input[type=color]{height:42px;padding:3px;cursor:pointer}.vvHexInput{font-family:monospace!important;font-size:12px!important;text-transform:uppercase}.vvColorName{font-size:8px;color:#6f675f;letter-spacing:.4px}.vvField textarea{min-height:82px;resize:vertical}.vvCheck{display:flex;gap:7px;align-items:center;font-size:9px}.vvMedia{display:grid;grid-template-columns:110px 1fr;gap:10px;align-items:center}.vvMedia img{width:110px;height:72px;object-fit:contain;background:#171513;border:1px solid #ddd}.vvBanner{border:1px solid #ddd8d2;padding:11px;margin-bottom:9px;background:#fcfbfa}.vvBannerHead{display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:9px}.vvBannerHead b{font-size:10px}.vvBannerTools{display:flex;gap:5px}.vvBannerTools button{border:1px solid #d8d1ca;background:#fff;padding:6px 8px;font-size:8px}.vvPreviewWrap{background:#ede9e5;padding:14px;overflow:auto}.vvPreview{margin:auto;background:#fbfaf8;border:1px solid #cfc7c0;box-shadow:0 8px 28px #0001;transition:width .2s;overflow:hidden}.vvPreview.desktop{width:min(100%,760px)}.vvPreview.mobile{width:390px;max-width:100%}.vvPreviewHeader{height:54px;background:#171513;display:flex;align-items:center;justify-content:center}.vvPreviewHeader img{max-width:130px;max-height:50px;object-fit:contain}.vvPreviewNotice{text-align:center;padding:6px 10px;color:#fff;font-size:8px}.vvPreviewBanner{aspect-ratio:3/1;background:#ddd;overflow:hidden}.vvPreviewBanner img{width:100%;height:100%;object-fit:cover}.vvPreviewBody{padding:18px;text-align:center}.vvPreviewBody .ey{font-size:7px;letter-spacing:1.3px}.vvPreviewBody h4{font:22px Georgia,serif;margin:5px 0 10px}.vvPreviewBody p{font-size:9px;line-height:1.5;color:#69615b}.vvPreviewFooter{padding:16px;background:#171513;color:#fff;text-align:center;font-size:8px}.vvLiveWrap{display:none;margin-top:12px;padding:10px;background:#dcd6d0;overflow:auto}.vvLiveWrap.open{display:block}.vvLiveFrame{display:block;margin:auto;border:1px solid #bfb6ae;background:#fff;height:720px;box-shadow:0 8px 30px #0002}.vvLiveFrame.desktop{width:100%;min-width:720px}.vvLiveFrame.mobile{width:390px;max-width:390px}.vvHint{font-size:8px;color:#888;line-height:1.5;margin-top:5px}.vvGuardrail{margin:0 0 12px;padding:10px 12px;border-left:3px solid #8a735f;background:#f5f1ed;color:#6d655e;font-size:9px;line-height:1.55}.vvField input,.vvField textarea{overflow-wrap:anywhere}.vvPreviewHeader img{width:100%;height:100%;max-width:150px;max-height:50px;object-fit:contain!important}.vvPreviewBanner img{width:100%;height:100%;object-fit:cover!important;object-position:center!important}.vvConfirmOverlay{position:fixed;inset:0;z-index:180000;background:#171513b8;display:flex;align-items:center;justify-content:center;padding:18px}.vvConfirmCard{width:min(92vw,520px);background:#fbfaf8;border:1px solid #d8d1ca;box-shadow:0 24px 80px #0007;padding:30px 26px;text-align:center}.vvConfirmBrand{font:30px Georgia,serif;letter-spacing:8px;color:#171513;margin-bottom:22px}.vvConfirmEyebrow{font-size:8px;font-weight:bold;letter-spacing:2px;color:#8a735f;margin-bottom:8px}.vvConfirmCard h3{font:28px/1.12 Georgia,serif;margin:0 0 12px;color:#171513}.vvConfirmCard p{font-size:11px;line-height:1.65;color:#665f59;margin:0 auto 22px;max-width:390px}.vvConfirmActions{display:flex;gap:9px;justify-content:center;flex-wrap:wrap}.vvConfirmActions button{min-width:135px;padding:12px 16px;border:1px solid #171513;background:#fff;color:#171513;font-size:9px;font-weight:bold;letter-spacing:.8px}.vvConfirmActions .primary{background:#171513;color:#fff}.vvConfirmActions .danger{background:#8b403a;border-color:#8b403a;color:#fff}@media(max-width:520px){.vvConfirmCard{padding:26px 18px}.vvConfirmBrand{font-size:25px;letter-spacing:6px}.vvConfirmCard h3{font-size:24px}.vvConfirmActions button{flex:1 1 42%;min-width:0}}@media(max-width:850px){.vvGrid{grid-template-columns:1fr}.vvFields{grid-template-columns:1fr}.vvField.full{grid-column:auto}.vvTop{display:grid}.vvActions button{min-height:40px}.vvMedia{grid-template-columns:82px 1fr}.vvMedia img{width:82px;height:62px}}';
 document.head.appendChild(st)
}
const visualClone=x=>JSON.parse(JSON.stringify(x||{}));
async function loadAdminVisual(force=false){
 if(adminVisualState&&!force)return adminVisualState;
 const r=await fetch('/api/admin/site/visual?t='+Date.now(),{cache:'no-store',credentials:'same-origin'}),d=await r.json().catch(()=>({}));
 if(!r.ok||!d.ok)throw Error(d.error||'Não foi possível carregar a central visual.');
 adminVisualState=d;if(!adminVisualDraft||force)adminVisualDraft=visualClone(d.draft||d.published||{});return d
}
function visualZonesText(zones){return (Array.isArray(zones)?zones:[]).map(z=>[z.product,Number(z.left)||0,Number(z.width)||10].join(':')).join('; ')}
function parseVisualZones(text){return String(text||'').split(';').map(x=>x.trim()).filter(Boolean).slice(0,5).map(x=>{const [product,left,width]=x.split(':').map(v=>String(v||'').trim());return{product,left:Number(left)||0,width:Number(width)||10}}).filter(x=>x.product)}
function visualBannerHtml(b,i){
 return '<div class="vvBanner" data-vv-banner="'+i+'"><div class="vvBannerHead"><b>BANNER '+(i+1)+'</b><div class="vvBannerTools"><button type="button" data-vv-up="'+i+'">↑</button><button type="button" data-vv-down="'+i+'">↓</button><button type="button" data-vv-remove="'+i+'">REMOVER</button></div></div>'+
 '<div class="vvMedia"><img id="vvBannerImg'+i+'" src="'+esc(b.imageUrl||'')+'" alt=""><div><div class="vvField"><label>TROCAR IMAGEM</label><input type="file" accept="image/png,image/jpeg,image/webp" data-vv-banner-file="'+i+'"></div><div class="vvHint">Padronizada automaticamente em 1600×533 (3:1), com corte central seguro. Só aparece na loja após PUBLICAR ALTERAÇÕES.</div></div></div>'+
 '<input type="hidden" data-vv-k="imageUrl" value="'+esc(b.imageUrl||'')+'"><div class="vvFields" style="margin-top:10px"><label class="vvCheck"><input type="checkbox" data-vv-k="active" '+(b.active!==false?'checked':'')+'> ATIVO</label><div class="vvField"><label>ORDEM</label><input type="number" min="0" max="9999" data-vv-k="sortOrder" value="'+Number(b.sortOrder||i+1)+'"></div>'+
 '<div class="vvField full"><label>TEXTO ALTERNATIVO</label><input data-vv-k="alt" maxlength="100" value="'+esc(b.alt||'Banner VALENZA')+'"></div>'+
 '<div class="vvField"><label>AO CLICAR</label><select data-vv-k="targetType"><option value="product" '+(b.targetType==='product'?'selected':'')+'>Abrir produto</option><option value="url" '+(b.targetType==='url'?'selected':'')+'>Abrir link</option><option value="zones" '+(b.targetType==='zones'?'selected':'')+'>Zonas de produtos</option><option value="none" '+(b.targetType==='none'?'selected':'')+'>Sem ação</option></select></div>'+
 '<div class="vvField"><label>PRODUTO OU LINK</label><input data-vv-k="targetValue" maxlength="220" value="'+esc(b.targetValue||'')+'" placeholder="asad ou https://..."></div>'+
 '<div class="vvField full"><label>ZONAS · produto:esquerda:largura; ...</label><input data-vv-k="zones" maxlength="300" value="'+esc(visualZonesText(b.zones))+'" placeholder="asad:25:17; attar:42:17"></div></div></div>'
}
function collectVisualConfig(){
 const c=visualClone(adminVisualDraft||{}),g=id=>document.getElementById(id),val=id=>g(id)?.value??'',checked=id=>!!g(id)?.checked;
 c.logoUrl=val('vvLogoUrl')||c.logoUrl;c.faviconUrl=val('vvFaviconUrl')||c.faviconUrl;
 c.colors={header:visualHex(val('vvColorHeader'),'#171513'),footer:visualHex(val('vvColorFooter'),visualHex(val('vvColorHeader'),'#171513')),accountCart:visualHex(val('vvColorAccountCart'),'#FFFFFF'),accent:visualHex(val('vvColorAccent'),'#8A735F'),background:visualHex(val('vvColorBg'),'#FBFAF8'),text:visualHex(val('vvColorText'),'#171513')};
 c.home={...(c.home||{}),showFeatured:checked('vvShowFeatured'),showCatalog:checked('vvShowCatalog'),showAbout:checked('vvShowAbout'),featuredTitle:val('vvFeaturedTitle'),catalogEyebrow:val('vvCatalogEyebrow'),catalogTitle:val('vvCatalogTitle'),aboutEyebrow:val('vvAboutEyebrow'),aboutTitle:val('vvAboutTitle'),aboutParagraphs:[val('vvAbout1'),val('vvAbout2')].filter(Boolean),closingText:val('vvClosing')};
 c.catalog={...(c.catalog||{}),showFilters:checked('vvShowFilters'),categoryTitle:val('vvCategoryGroup'),audienceTitle:val('vvAudienceGroup'),lineTitle:val('vvLineGroup'),labels:{...((c.catalog||{}).labels||{}),feminino:val('vvLabelFeminino'),masculino:val('vvLabelMasculino'),unissex:val('vvLabelUnissex'),arabes:val('vvLabelArabes'),designer:val('vvLabelDesigner'),decants:val('vvLabelDecants'),perfumes:val('vvLabelPerfumes')}};
 c.contact={...(c.contact||{}),email:val('vvEmail'),whatsapp:val('vvWhatsapp'),whatsappDisplay:val('vvWhatsappDisplay'),location:val('vvLocation'),instagram:val('vvInstagram'),facebook:val('vvFacebook')};
 c.footer={...(c.footer||{}),tagline:val('vvFooterTagline'),description:val('vvFooterDescription')};
 c.notice={enabled:checked('vvNoticeEnabled'),text:val('vvNoticeText'),url:val('vvNoticeUrl')};
 c.banners=[...document.querySelectorAll('[data-vv-banner]')].map(card=>{const q=k=>card.querySelector('[data-vv-k="'+k+'"]'),type=q('targetType')?.value||'none';return{id:String((adminVisualDraft?.banners?.[Number(card.dataset.vvBanner)]?.id)||('banner-'+(Number(card.dataset.vvBanner)+1))),active:!!q('active')?.checked,sortOrder:Number(q('sortOrder')?.value)||0,alt:q('alt')?.value||'',imageUrl:q('imageUrl')?.value||'',targetType:type,targetValue:q('targetValue')?.value||'',zones:parseVisualZones(q('zones')?.value)}}).sort((a,b)=>a.sortOrder-b.sortOrder);
 return c
}
function renderVisualPreview(){
 const c=adminVisualDraft||{},p=document.getElementById('vvPreview');if(!p)return;const colors=c.colors||{},home=c.home||{},footer=c.footer||{},notice=c.notice||{},banner=(c.banners||[]).filter(x=>x.active!==false&&x.imageUrl).sort((a,b)=>Number(a.sortOrder||0)-Number(b.sortOrder||0))[0];
 p.className='vvPreview '+adminVisualPreviewMode;p.innerHTML='<div class="vvPreviewHeader" style="background:'+esc(colors.header||'#171513')+'">'+(c.logoUrl?'<img src="'+esc(c.logoUrl)+'" alt="VALENZA">':'')+'</div>'+(notice.enabled&&notice.text?'<div class="vvPreviewNotice" style="background:'+esc(colors.accent||'#8a735f')+'">'+esc(notice.text)+'</div>':'')+(banner?'<div class="vvPreviewBanner"><img src="'+esc(banner.imageUrl)+'" alt=""></div>':'')+'<div class="vvPreviewBody" style="background:'+esc(colors.background||'#fbfaf8')+';color:'+esc(colors.text||'#171513')+'"><div class="ey" style="color:'+esc(colors.accent||'#8a735f')+'">'+esc(home.catalogEyebrow||'CATÁLOGO VALENZA')+'</div><h4>'+esc(home.catalogTitle||'Fragrâncias selecionadas')+'</h4><p>'+esc((home.aboutParagraphs||[])[0]||'Prévia da identidade e dos textos da loja.')+'</p></div><div class="vvPreviewFooter" style="background:'+esc(colors.footer||colors.header||'#171513')+'">'+esc(footer.tagline||'VALENZA PARFUMS')+'</div>'
}
async function openVisualLivePreview(mode){
 adminVisualPreviewMode=mode==='mobile'?'mobile':'desktop';await saveVisualDraft();
 const wrap=document.getElementById('vvLiveWrap'),frame=document.getElementById('vvLivePreview');if(!wrap||!frame)return;
 wrap.classList.add('open');frame.className='vvLiveFrame '+adminVisualPreviewMode;frame.src='/?visual-preview=draft&v='+Date.now();wrap.scrollIntoView({behavior:'smooth',block:'start'})
}
async function adminPrepareVisualAsset(kind,file){
 if(!file||!/^image\/(jpeg|png|webp)$/i.test(file.type||''))throw Error('Escolha uma imagem JPG, PNG ou WebP.');
 if(file.size>12*1024*1024)throw Error('A imagem original é grande demais. Escolha um arquivo de até 12 MB.');
 const presets={logo:{w:1200,h:600,mode:'contain',quality:.9,label:'logo 2:1'},favicon:{w:512,h:512,mode:'contain',quality:.9,label:'favicon quadrado'},banner:{w:1600,h:533,mode:'cover',quality:.86,label:'banner 3:1'}},p=presets[kind];
 if(!p)throw Error('Tipo de imagem visual inválido.');
 const url=URL.createObjectURL(file);
 try{
  const img=await new Promise((resolve,reject)=>{const el=new Image();el.onload=()=>resolve(el);el.onerror=()=>reject(Error('Não foi possível abrir esta imagem.'));el.src=url});
  const sw=img.naturalWidth||img.width,sh=img.naturalHeight||img.height;if(sw<64||sh<64)throw Error('A imagem é pequena demais para manter boa qualidade.');
  const canvas=document.createElement('canvas');canvas.width=p.w;canvas.height=p.h;const ctx=canvas.getContext('2d',{alpha:true});ctx.clearRect(0,0,p.w,p.h);
  if(p.mode==='cover'){
   const scale=Math.max(p.w/sw,p.h/sh),dw=sw*scale,dh=sh*scale,dx=(p.w-dw)/2,dy=(p.h-dh)/2;ctx.drawImage(img,dx,dy,dw,dh)
  }else{
   const scale=Math.min(p.w/sw,p.h/sh),dw=sw*scale,dh=sh*scale,dx=(p.w-dw)/2,dy=(p.h-dh)/2;ctx.drawImage(img,dx,dy,dw,dh)
  }
  let data=canvas.toDataURL('image/webp',p.quality);
  if(data.length>1600000)data=canvas.toDataURL('image/webp',.76);
  if(data.length>1600000)throw Error('A imagem padronizada ainda ficou grande demais. Escolha outra imagem.');
  return data
 }finally{URL.revokeObjectURL(url)}
}

async function uploadVisualAsset(kind,file){
 const dataUrl=await adminPrepareVisualAsset(kind,file),r=await fetch('/api/admin/site/visual/asset',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,dataUrl})}),d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw Error(d.error||'Não foi possível enviar a imagem.');return d.url
}
async function saveVisualDraft(){
 adminVisualDraft=collectVisualConfig();const r=await fetch('/api/admin/site/visual/draft',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({config:adminVisualDraft})}),d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw Error(d.error||'Não foi possível salvar o rascunho.');adminVisualDraft=visualClone(d.draft);adminVisualState={...(adminVisualState||{}),draft:visualClone(d.draft)};return d
}
async function publishVisualDraft(){
 await saveVisualDraft();const r=await fetch('/api/admin/site/visual/publish',{method:'POST',credentials:'same-origin'}),d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw Error(d.error||'Não foi possível publicar.');adminVisualState=await loadAdminVisual(true);adminVisualDraft=visualClone(adminVisualState.draft);return d
}
async function resetVisualDraft(){
 const r=await fetch('/api/admin/site/visual/reset',{method:'POST',credentials:'same-origin'}),d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw Error(d.error||'Não foi possível descartar o rascunho.');adminVisualState=await loadAdminVisual(true);adminVisualDraft=visualClone(adminVisualState.draft);return d
}
async function renderAdminVisual(force=false){
 visualAdminCss();const body=document.getElementById('vaBody');if(!body)return;body.innerHTML='<div class="ccEmpty">Carregando central visual...</div>';
 const state=await loadAdminVisual(force),c=adminVisualDraft||state.draft||{},h=c.home||{},cat=c.catalog||{},labels=cat.labels||{},co=c.contact||{},f=c.footer||{},n=c.notice||{},colors=c.colors||{},dirty=JSON.stringify(c)!==JSON.stringify(state.published||{});
 body.innerHTML='<div class="vvGuardrail"><b>PADRONIZAÇÃO ATIVA:</b> logo, favicon e banners são ajustados automaticamente para proporções seguras. Textos têm limites para não estourar PC ou celular. A prévia real continua disponível antes de publicar.</div><div class="vvTop"><div><h3 style="font:26px Georgia,serif;margin:0 0 5px">Central visual da loja</h3><div class="vvStatus">'+(dirty?'<b style="color:#8b6031">RASCUNHO COM ALTERAÇÕES NÃO PUBLICADAS</b>':'Rascunho igual à versão publicada')+'<br>Última publicação: '+esc(state.publishedAt?dt(state.publishedAt):'configuração original da loja')+'</div></div><div class="vvActions"><button id="vvSave">SALVAR RASCUNHO</button><button id="vvDiscard" class="danger">DESCARTAR RASCUNHO</button><button id="vvDesktop">PRÉVIA REAL PC</button><button id="vvMobile">PRÉVIA REAL CELULAR</button><button id="vvPublish" class="publish">PUBLICAR ALTERAÇÕES</button></div></div>'+
 '<div class="vvGrid"><div>'+
 '<div class="vaPanel"><h3>Identidade</h3><div class="vvMedia"><img id="vvLogoPreview" src="'+esc(c.logoUrl||'')+'" alt=""><div><div class="vvField"><label>NOVA LOGO</label><input id="vvLogoFile" type="file" accept="image/png,image/jpeg,image/webp"></div><div class="vvHint">A logo é encaixada automaticamente em 1200×600 (2:1), sem esticar. PNG/WebP com transparência é o ideal.</div></div></div><input id="vvLogoUrl" type="hidden" value="'+esc(c.logoUrl||'')+'"><div class="vvMedia" style="margin-top:12px"><img id="vvFaviconPreview" src="'+esc(c.faviconUrl||'')+'" alt="" style="object-fit:contain"><div><div class="vvField"><label>NOVO FAVICON</label><input id="vvFaviconFile" type="file" accept="image/png,image/jpeg,image/webp"></div><div class="vvHint">Padronizado automaticamente em 512×512.</div></div></div><input id="vvFaviconUrl" type="hidden" value="'+esc(c.faviconUrl||'')+'"><div class="vvFields" style="margin-top:12px">'+visualColorControl('vvColorHeader','TOPO / CABEÇALHO',colors.header||'#171513')+visualColorControl('vvColorFooter','RODAPÉ',colors.footer||colors.header||'#171513')+visualColorControl('vvColorAccountCart','MINHA CONTA + CARRINHO · TEXTO',colors.accountCart||'#FFFFFF')+'<div class="vvHint" style="grid-column:1/-1;margin-top:-4px">Uma única cor para Minha Conta e Carrinho. O fundo do botão Carrinho ajusta o contraste automaticamente.</div>'+visualColorControl('vvColorAccent','DESTAQUE / BRONZE',colors.accent||'#8A735F')+visualColorControl('vvColorBg','FUNDO PRINCIPAL',colors.background||'#FBFAF8')+visualColorControl('vvColorText','TEXTO PRINCIPAL',colors.text||'#171513')+'</div></div>'+
 '<div class="vaPanel" style="margin-top:12px"><h3>Home</h3><div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:12px"><label class="vvCheck"><input id="vvShowFeatured" type="checkbox" '+(h.showFeatured!==false?'checked':'')+'> Destaques</label><label class="vvCheck"><input id="vvShowCatalog" type="checkbox" '+(h.showCatalog!==false?'checked':'')+'> Catálogo</label><label class="vvCheck"><input id="vvShowAbout" type="checkbox" '+(h.showAbout!==false?'checked':'')+'> Quem Somos</label></div><div class="vvFields"><div class="vvField full"><label>TÍTULO DOS DESTAQUES</label><input id="vvFeaturedTitle" maxlength="52" value="'+esc(h.featuredTitle||'')+'"></div><div class="vvField"><label>CHAMADA DO CATÁLOGO</label><input id="vvCatalogEyebrow" maxlength="32" value="'+esc(h.catalogEyebrow||'')+'"></div><div class="vvField"><label>TÍTULO DO CATÁLOGO</label><input id="vvCatalogTitle" maxlength="52" value="'+esc(h.catalogTitle||'')+'"></div><div class="vvField"><label>CHAMADA QUEM SOMOS</label><input id="vvAboutEyebrow" maxlength="32" value="'+esc(h.aboutEyebrow||'')+'"></div><div class="vvField"><label>TÍTULO QUEM SOMOS</label><input id="vvAboutTitle" maxlength="52" value="'+esc(h.aboutTitle||'')+'"></div><div class="vvField full"><label>QUEM SOMOS · PARÁGRAFO 1</label><textarea id="vvAbout1" maxlength="420">'+esc((h.aboutParagraphs||[])[0]||'')+'</textarea></div><div class="vvField full"><label>QUEM SOMOS · PARÁGRAFO 2</label><textarea id="vvAbout2" maxlength="420">'+esc((h.aboutParagraphs||[])[1]||'')+'</textarea></div><div class="vvField full"><label>FRASE DE FECHAMENTO</label><input id="vvClosing" maxlength="120" value="'+esc(h.closingText||'')+'"></div></div></div>'+
 '<div class="vaPanel" style="margin-top:12px"><h3>Categorias e filtros</h3><label class="vvCheck"><input id="vvShowFilters" type="checkbox" '+(cat.showFilters!==false?'checked':'')+'> Mostrar filtros do catálogo</label><div class="vvFields" style="margin-top:10px"><div class="vvField"><label>TÍTULO · CATEGORIA</label><input id="vvCategoryGroup" maxlength="24" value="'+esc(cat.categoryTitle||'CATEGORIA')+'"></div><div class="vvField"><label>TÍTULO · PÚBLICO</label><input id="vvAudienceGroup" maxlength="24" value="'+esc(cat.audienceTitle||'PARA QUEM')+'"></div><div class="vvField"><label>TÍTULO · LINHA</label><input id="vvLineGroup" maxlength="24" value="'+esc(cat.lineTitle||'LINHA')+'"></div><div class="vvField"><label>FEMININO</label><input id="vvLabelFeminino" maxlength="28" value="'+esc(labels.feminino||'Femininos')+'"></div><div class="vvField"><label>MASCULINO</label><input id="vvLabelMasculino" maxlength="28" value="'+esc(labels.masculino||'Masculinos')+'"></div><div class="vvField"><label>UNISSEX</label><input id="vvLabelUnissex" maxlength="28" value="'+esc(labels.unissex||'Unissex')+'"></div><div class="vvField"><label>ÁRABES</label><input id="vvLabelArabes" maxlength="28" value="'+esc(labels.arabes||'Árabes')+'"></div><div class="vvField"><label>DESIGNER</label><input id="vvLabelDesigner" maxlength="28" value="'+esc(labels.designer||'Designer')+'"></div><div class="vvField"><label>DECANTS</label><input id="vvLabelDecants" maxlength="28" value="'+esc(labels.decants||'Decants')+'"></div><div class="vvField"><label>PERFUMES</label><input id="vvLabelPerfumes" maxlength="28" value="'+esc(labels.perfumes||'Perfumes')+'"></div></div></div>'+ '<div class="vaPanel" style="margin-top:12px"><h3>Atendimento e rodapé</h3><div class="vvFields"><div class="vvField"><label>E-MAIL</label><input id="vvEmail" type="email" maxlength="120" value="'+esc(co.email||'')+'"></div><div class="vvField"><label>WHATSAPP · SOMENTE NÚMEROS</label><input id="vvWhatsapp" inputmode="numeric" maxlength="15" value="'+esc(co.whatsapp||'')+'"></div><div class="vvField"><label>WHATSAPP EXIBIDO</label><input id="vvWhatsappDisplay" maxlength="32" value="'+esc(co.whatsappDisplay||'')+'"></div><div class="vvField"><label>LOCALIZAÇÃO</label><input id="vvLocation" maxlength="80" value="'+esc(co.location||'')+'"></div><div class="vvField"><label>INSTAGRAM · HTTPS</label><input id="vvInstagram" maxlength="240" value="'+esc(co.instagram||'')+'"></div><div class="vvField"><label>FACEBOOK · HTTPS</label><input id="vvFacebook" maxlength="240" value="'+esc(co.facebook||'')+'"></div><div class="vvField full"><label>FRASE DA MARCA</label><input id="vvFooterTagline" maxlength="80" value="'+esc(f.tagline||'')+'"></div><div class="vvField full"><label>DESCRIÇÃO DO RODAPÉ</label><textarea id="vvFooterDescription" maxlength="320">'+esc(f.description||'')+'</textarea></div><div class="vvField full"><div style="padding:11px;border:1px solid #d8d1ca;background:#f7f4f1;font-size:9px;line-height:1.55"><b>DADOS LEGAIS PROTEGIDOS</b><br>CPF, endereço operacional e identificação jurídica não são alterados pela Central Visual. Isso evita divergência com Termos, Privacidade e políticas da loja.</div></div></div></div>'+
 '<div class="vaPanel" style="margin-top:12px"><h3>Faixa de aviso</h3><label class="vvCheck"><input id="vvNoticeEnabled" type="checkbox" '+(n.enabled?'checked':'')+'> Mostrar faixa</label><div class="vvFields" style="margin-top:10px"><div class="vvField full"><label>TEXTO</label><input id="vvNoticeText" maxlength="110" value="'+esc(n.text||'')+'"></div><div class="vvField full"><label>LINK OPCIONAL</label><input id="vvNoticeUrl" maxlength="240" value="'+esc(n.url||'')+'"></div></div></div>'+
 '</div><div><div class="vaPanel"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3>Banners</h3><button class="ccBtn" id="vvAddBanner">+ NOVO BANNER</button></div><div id="vvBanners">'+(c.banners||[]).map(visualBannerHtml).join('')+'</div></div><div class="vaPanel" style="margin-top:12px"><h3>Prévia antes de publicar</h3><div class="vvPreviewWrap"><div id="vvPreview" class="vvPreview '+adminVisualPreviewMode+'"></div></div><div id="vvLiveWrap" class="vvLiveWrap"><iframe id="vvLivePreview" class="vvLiveFrame '+adminVisualPreviewMode+'" title="Prévia real da loja"></iframe></div><p class="vvHint">A mini prévia acompanha a digitação. Os botões PRÉVIA REAL salvam apenas o rascunho e carregam a própria loja em PC/celular. Nada fica público até PUBLICAR ALTERAÇÕES.</p></div></div></div>';
 const syncDraft=()=>{try{adminVisualDraft=collectVisualConfig();renderVisualPreview()}catch{}};
 ['vvColorHeader','vvColorFooter','vvColorAccountCart','vvColorAccent','vvColorBg','vvColorText'].forEach(id=>bindVisualColor(id,syncDraft));
 body.addEventListener('input',syncDraft);body.addEventListener('change',e=>{if(!e.target.matches('input[type=file]'))syncDraft()});
 document.getElementById('vvSave').onclick=async e=>{e.currentTarget.disabled=true;try{const d=await saveVisualDraft();window.valenzaNotice?.(d.message);await renderAdminVisual(true)}catch(err){window.valenzaNotice?.(adminErrorMessage(err))}finally{e.currentTarget.disabled=false}};
 document.getElementById('vvPublish').onclick=async e=>{e.currentTarget.disabled=true;try{const ok=await visualConfirmDialog({eyebrow:'PUBLICAÇÃO DA LOJA',title:'Publicar alterações agora?',message:'O rascunho será aplicado à VALENZA e ficará visível para os clientes. Você poderá criar outro rascunho depois sem alterar esta versão até publicar novamente.',confirmLabel:'PUBLICAR NA LOJA'});if(!ok)return;const d=await publishVisualDraft();window.valenzaNotice?.(d.message);await renderAdminVisual(true)}catch(err){window.valenzaNotice?.(adminErrorMessage(err))}finally{e.currentTarget.disabled=false}};
 document.getElementById('vvDiscard').onclick=async()=>{const ok=await visualConfirmDialog({eyebrow:'RASCUNHO',title:'Descartar alterações?',message:'Todas as alterações que ainda não foram publicadas serão apagadas e o rascunho voltará para a versão atualmente publicada.',confirmLabel:'DESCARTAR RASCUNHO',danger:true});if(!ok)return;try{const d=await resetVisualDraft();window.valenzaNotice?.(d.message);await renderAdminVisual(true)}catch(err){window.valenzaNotice?.(adminErrorMessage(err))}};
 document.getElementById('vvDesktop').onclick=async e=>{e.currentTarget.disabled=true;try{await openVisualLivePreview('desktop')}catch(err){window.valenzaNotice?.(adminErrorMessage(err))}finally{e.currentTarget.disabled=false}};
 document.getElementById('vvMobile').onclick=async e=>{e.currentTarget.disabled=true;try{await openVisualLivePreview('mobile')}catch(err){window.valenzaNotice?.(adminErrorMessage(err))}finally{e.currentTarget.disabled=false}};
 document.getElementById('vvLogoFile').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{e.target.disabled=true;const url=await uploadVisualAsset('logo',file);document.getElementById('vvLogoUrl').value=url;document.getElementById('vvLogoPreview').src=url;syncDraft();window.valenzaNotice?.('Logo enviada para o rascunho.')}catch(err){window.valenzaNotice?.(adminErrorMessage(err))}finally{e.target.disabled=false}};
 document.getElementById('vvFaviconFile').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{e.target.disabled=true;const url=await uploadVisualAsset('favicon',file);document.getElementById('vvFaviconUrl').value=url;document.getElementById('vvFaviconPreview').src=url;syncDraft();window.valenzaNotice?.('Favicon enviado para o rascunho.')}catch(err){window.valenzaNotice?.(adminErrorMessage(err))}finally{e.target.disabled=false}};
 document.querySelectorAll('[data-vv-banner-file]').forEach(input=>input.onchange=async e=>{const i=Number(e.target.dataset.vvBannerFile),file=e.target.files?.[0];if(!file)return;try{adminVisualDraft=collectVisualConfig();e.target.disabled=true;const url=await uploadVisualAsset('banner',file);adminVisualDraft.banners[i].imageUrl=url;await renderAdminVisual(false);window.valenzaNotice?.('Banner enviado para o rascunho.')}catch(err){window.valenzaNotice?.(adminErrorMessage(err))}finally{e.target.disabled=false}});
 document.querySelectorAll('[data-vv-up]').forEach(b=>b.onclick=()=>{adminVisualDraft=collectVisualConfig();const i=Number(b.dataset.vvUp);if(i>0){[adminVisualDraft.banners[i-1],adminVisualDraft.banners[i]]=[adminVisualDraft.banners[i],adminVisualDraft.banners[i-1]];adminVisualDraft.banners.forEach((x,j)=>x.sortOrder=j+1);renderAdminVisual(false)}});
 document.querySelectorAll('[data-vv-down]').forEach(b=>b.onclick=()=>{adminVisualDraft=collectVisualConfig();const i=Number(b.dataset.vvDown);if(i<adminVisualDraft.banners.length-1){[adminVisualDraft.banners[i+1],adminVisualDraft.banners[i]]=[adminVisualDraft.banners[i],adminVisualDraft.banners[i+1]];adminVisualDraft.banners.forEach((x,j)=>x.sortOrder=j+1);renderAdminVisual(false)}});
 document.querySelectorAll('[data-vv-remove]').forEach(b=>b.onclick=async()=>{adminVisualDraft=collectVisualConfig();const i=Number(b.dataset.vvRemove),item=adminVisualDraft.banners[i];const ok=await visualConfirmDialog({eyebrow:'BANNERS',title:'Remover este banner?',message:'O banner '+String(item?.alt||'selecionado')+' será removido somente do rascunho. A loja pública não muda até você publicar.',confirmLabel:'REMOVER BANNER',danger:true});if(ok){adminVisualDraft.banners.splice(i,1);adminVisualDraft.banners.forEach((x,j)=>x.sortOrder=j+1);renderAdminVisual(false)}});
 document.getElementById('vvAddBanner').onclick=()=>{adminVisualDraft=collectVisualConfig();if((adminVisualDraft.banners||[]).length>=16){window.valenzaNotice?.('Limite de 16 banners.');return}adminVisualDraft.banners.push({id:'banner-'+Date.now(),active:false,sortOrder:adminVisualDraft.banners.length+1,alt:'Novo banner VALENZA',imageUrl:'',targetType:'none',targetValue:'',zones:[]});renderAdminVisual(false)};
 renderVisualPreview()
}

function renderAdminBody(){
 const d=adminData||{},m=d.metrics||{},body=document.getElementById('vaBody');document.querySelectorAll('.vaTools button').forEach(b=>b.classList.toggle('active',b.dataset.v===adminView));
 if(adminView==='visual'){renderAdminVisual(false).catch(e=>{body.innerHTML='<div class="ccEmpty">'+esc(adminErrorMessage(e,'Não foi possível carregar a central visual.'))+'</div>'});return}
 if(adminView==='overview'){
  const attention=[...(d.operationalAlerts||[]),...(d.notifications||[]).filter(x=>!x.read_at).slice(0,5)];
  const cards=[['Clientes',m.customers,'Cadastros'],['Confirmados',m.verifiedCustomers,'E-mails verificados'],['Pedidos',m.orders,'Todos os status'],['Pagos reais',m.paidOrders,'Testes excluídos'],['Faturamento real',money(m.revenue),'Testes excluídos'],['Ticket médio',money(m.averageTicket),'Vendas reais'],['Pendentes',m.pendingOrders,'Aguardando/processando'],['Estoque',m.inventoryUnits+' un.','Repor: '+Number(m.restockProducts||0)+' · Esgotados: '+Number(m.outOfStockProducts||0)]];
  body.innerHTML=(attention.length?'<div class="vaPanel" style="margin-bottom:12px"><h3>Precisa da sua atenção</h3><div class="vaAlertList">'+attention.slice(0,5).map(x=>'<div class="vaAlert '+esc(x.severity||'info')+'"><div><b>'+esc(x.title||'Alerta')+'</b><p>'+esc(x.message||'')+'</p></div><time style="font-size:8px;line-height:1.45;text-align:right;white-space:nowrap">'+(x.created_at?dt(x.created_at):'<span style="color:#999">ATUALIZADO</span><br>'+dt(d.generatedAt))+'</time></div>').join('')+'</div></div>':'')+'<div class="vaMetrics">'+cards.map(x=>'<div class="vaMetric"><span>'+esc(x[0])+'</span><b>'+esc(x[1])+'</b><small>'+esc(x[2])+'</small></div>').join('')+'</div><div class="vaGrid"><div class="vaPanel"><h3>Pedidos recentes</h3>'+orderTable((d.recentOrders||[]).slice(0,8))+'</div><div class="vaPanel"><h3>Mais vendidos</h3><div class="vaList">'+((d.topProducts||[]).length?(d.topProducts||[]).map(x=>'<div class="vaRow"><div><b>'+esc(x.name||x.product_id)+'</b><br><small>'+esc(x.brand||'')+'</small></div><div style="text-align:right"><b>'+Number(x.units||0)+' un.</b><br><small>'+money(x.value)+'</small></div></div>').join(''):'<div class="vaEmpty">Ainda sem vendas pagas.</div>')+'</div></div></div>';return
 }
 if(adminView==='alerts'){
  const saved=d.notifications||[],ops=d.operationalAlerts||[],items=[...ops.map(x=>({...x,created_at:null,read_at:null,operational:true})),...saved];
  body.innerHTML='<div class="vaPanel"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><div><h3 style="margin-bottom:4px">Central de alertas</h3><p style="font-size:9px;color:#777;margin:0">Compras confirmadas, envio, estoque e pagamentos que precisam da sua atenção.</p></div>'+(Number(m.unreadNotifications||0)?'<button class="ccBtn" id="vaReadAlerts">MARCAR COMO LIDOS</button>':'')+'</div><div class="vaAlertList" style="margin-top:14px">'+(items.length?items.map(x=>'<div class="vaAlert '+esc(x.severity||'info')+'"><div><b>'+esc(x.title||'Alerta')+(x.read_at?'':' · NOVO')+'</b><p>'+esc(x.message||'')+'</p></div><time style="font-size:8px;line-height:1.45;text-align:right;white-space:nowrap">'+(!x.operational&&x.created_at?dt(x.created_at):'<span style="color:#999">ATUALIZADO</span><br>'+dt(d.generatedAt))+'</time></div>').join(''):'<div class="vaEmpty">Tudo certo. Nenhum alerta no momento.</div>')+'</div></div>';
  const read=document.getElementById('vaReadAlerts');if(read)read.onclick=async()=>{read.disabled=true;try{const r=await fetch('/api/admin/notifications/read',{method:'POST',credentials:'same-origin'}),j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw Error(j.error||'Não foi possível atualizar os alertas.');await loadDashboard()}catch(e){read.disabled=false;alert(adminErrorMessage(e,'Não foi possível atualizar os alertas agora. Tente novamente.'))}};
  return
 }

 if(adminView==='opportunities'){
  const rows=d.opportunities||[],candidates=rows.filter(x=>x.abandoned),active=rows.filter(x=>String(x.status)==='active').length,recovered=Number(m.recoveredOpportunities||0),potential=Number(m.opportunityValue||0);
  const stageLabel=x=>({cart:'CARRINHO',checkout:'CHECKOUT',shipping:'FRETE',payment:'PAGAMENTO',payment_error:'ERRO NO PAGAMENTO'}[String(x.stage||'')]||'CARRINHO');
  const stateHtml=x=>{if(String(x.status)==='recovered')return'<span class="vaChip ok">RECUPERADO</span>';if(String(x.status)==='dismissed')return'<span class="vaChip">ARQUIVADO</span>';if(String(x.status)==='cleared')return'<span class="vaChip">CARRINHO LIMPO</span>';if(x.pending_payment)return'<span class="vaChip warn">PAGAMENTO PENDENTE</span>';if(String(x.stage)==='payment_error')return'<span class="vaChip bad">ERRO PAGAMENTO</span>';if(x.abandoned)return'<span class="vaChip warn">ABANDONADO</span>';return'<span class="vaChip ok">EM ANDAMENTO</span>'};
  const itemsText=x=>(x.items||[]).map(i=>String(i.name||i.id||'Produto')+' × '+Number(i.qty||1)).join(' · ')||'Carrinho sem itens';
  const lastSeen=x=>dt(x.last_seen_at||x.updated_at);
  const renderRows=arr=>arr.length?'<div style="overflow:auto"><table class="vaTable"><thead><tr><th>CLIENTE</th><th>CARRINHO</th><th>VALOR</th><th>ETAPA</th><th>STATUS</th><th>ÚLTIMA ATIVIDADE</th><th>AÇÃO</th></tr></thead><tbody>'+arr.map(x=>{const canContact=!!x.abandoned&&!x.pending_payment&&String(x.status)==='active',phone=String(x.phone||'').replace(/\D/g,'');return '<tr><td><b>'+esc(x.customer_name||'Cliente')+'</b><br><small>'+esc(x.email||'')+(phone?' · '+esc(phone):'')+'</small></td><td style="max-width:270px"><b>'+esc(itemsText(x))+'</b>'+(x.last_error?'<br><small style="color:#9a4b43">'+esc(x.last_error)+'</small>':'')+'</td><td><b>'+money(x.subtotal)+'</b></td><td>'+stageLabel(x)+(x.payment_method?'<br><small>'+esc(String(x.payment_method).toUpperCase())+'</small>':'')+'</td><td>'+stateHtml(x)+(x.contacted_at?'<br><small>Contato: '+dt(x.contacted_at)+'</small>':'')+(x.email_sent_at?'<br><small>E-mail enviado: '+dt(x.email_sent_at)+'</small>':'')+(x.recovered_at?'<br><small>Última recuperação: '+dt(x.recovered_at)+'</small>':'')+'</td><td>'+lastSeen(x)+'</td><td><div style="display:flex;gap:5px;flex-wrap:wrap">'+(canContact&&!x.email_sent_at?'<button class="vaDeleteOne vaOppEmail" data-id="'+esc(x.id)+'">E-MAIL</button>':'')+(canContact&&phone?'<button class="vaDeleteOne vaOppWhatsapp" data-id="'+esc(x.id)+'" data-phone="'+esc(phone)+'" data-name="'+esc(x.customer_name||'Cliente')+'">WHATSAPP</button>':'')+(canContact?'<button class="vaDeleteOne vaOppContact" data-id="'+esc(x.id)+'">MARCAR CONTATO</button>':'')+(String(x.status)==='active'?'<button class="vaDeleteOne vaOppArchive" data-id="'+esc(x.id)+'">ARQUIVAR</button>':'')+'</div></td></tr>'}).join('')+'</tbody></table></div>':'<div class="vaEmpty">Nenhuma oportunidade registrada ainda.</div>';
  body.innerHTML='<div class="vaPanel" style="margin-bottom:12px"><h3>Central de oportunidades</h3><p style="font-size:9px;color:#777;line-height:1.6;margin:0">A VALENZA registra o carrinho de clientes logados. Um carrinho vira recuperável após 15 minutos sem atividade ou imediatamente quando há erro de pagamento. Pagamentos pendentes não recebem abordagem para evitar contato indevido.</p></div><div class="vaMetrics"><div class="vaMetric"><span>RECUPERÁVEIS</span><b>'+candidates.length+'</b><small>Precisam de atenção</small></div><div class="vaMetric"><span>VALOR POTENCIAL</span><b>'+money(potential)+'</b><small>Carrinhos recuperáveis</small></div><div class="vaMetric"><span>ATIVOS</span><b>'+active+'</b><small>Inclui em andamento</small></div><div class="vaMetric"><span>RECUPERAÇÕES</span><b>'+recovered+'</b><small>Compras recuperadas</small></div></div><div class="vaPanel" style="margin-bottom:12px"><h3>Prioridade agora</h3>'+renderRows(candidates)+'</div><div class="vaPanel"><h3>Histórico e atividade</h3><input class="vaSearch" id="vaOppSearch" placeholder="Buscar cliente, e-mail, produto ou status..."><div id="vaOppRows">'+renderRows(rows)+'</div></div>';
  const reloadOpp=async()=>{await loadDashboard();adminView='opportunities';renderAdminBody()};
  const bindOpp=box=>{
   box.querySelectorAll('.vaOppEmail').forEach(b=>b.onclick=async()=>{if(!confirm('Enviar agora o e-mail de recuperação deste carrinho?'))return;b.disabled=true;b.textContent='ENVIANDO...';try{const r=await fetch('/api/admin/opportunities/email',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:b.dataset.id})}),j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw Error(j.error||'Não foi possível enviar.');alert('E-mail de recuperação enviado.');await reloadOpp()}catch(e){b.disabled=false;b.textContent='E-MAIL';alert(adminErrorMessage(e,'Não foi possível enviar o e-mail agora.'))}});
   box.querySelectorAll('.vaOppWhatsapp').forEach(b=>b.onclick=()=>{let phone=String(b.dataset.phone||'').replace(/\D/g,'');if(phone&&!phone.startsWith('55'))phone='55'+phone;const name=String(b.dataset.name||'Cliente').split(/\s+/)[0]||'Olá',msg='Olá, '+name+'! Aqui é da VALENZA PARFUMS. Vi que você deixou alguns perfumes no carrinho. Se quiser, posso te ajudar a concluir seu pedido ou tirar alguma dúvida. https://www.valenzaparfums.com.br/';window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(msg),'_blank','noopener')});
   box.querySelectorAll('.vaOppContact').forEach(b=>b.onclick=async()=>{b.disabled=true;try{const r=await fetch('/api/admin/opportunities/contacted',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:b.dataset.id})}),j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw Error(j.error||'Não foi possível atualizar.');await reloadOpp()}catch(e){b.disabled=false;alert(adminErrorMessage(e,'Não foi possível atualizar o contato.'))}});
   box.querySelectorAll('.vaOppArchive').forEach(b=>b.onclick=async()=>{if(!confirm('Arquivar esta oportunidade? O carrinho do cliente não será apagado.'))return;b.disabled=true;try{const r=await fetch('/api/admin/opportunities/archive',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:b.dataset.id})}),j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw Error(j.error||'Não foi possível arquivar.');await reloadOpp()}catch(e){b.disabled=false;alert(adminErrorMessage(e,'Não foi possível arquivar agora.'))}});
  };
  bindOpp(document);
  const search=document.getElementById('vaOppSearch'),box=document.getElementById('vaOppRows');if(search&&box)search.oninput=()=>{const q=search.value.trim().toLowerCase(),filtered=!q?rows:rows.filter(x=>[x.customer_name,x.email,x.stage,x.status,x.last_error,itemsText(x)].some(v=>String(v||'').toLowerCase().includes(q)));box.innerHTML=renderRows(filtered);bindOpp(box)};
  return
 }




 if(adminView==='events'){
  body.innerHTML='<div class="vaPanel"><h3>Central de Eventos</h3><div class="vaEmpty">Carregando histórico operacional...</div></div>';
  const eventFilters={orderId:'',eventType:'',category:'',status:'',date:''};
  let eventsBusy=false;
  const renderEvents=async()=>{
   if(eventsBusy)return;
   eventsBusy=true;
   const status=document.getElementById('vaEventsStatus');
   if(status){status.textContent='Atualizando histórico...';status.style.color='#756653'}
   for(const id of ['vaEventsRefresh','vaEventsApply','vaEventsClear']){const button=document.getElementById(id);if(button){button.disabled=true;if(id==='vaEventsRefresh')button.textContent='ATUALIZANDO...'}}
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000);
   try{
    const qs=new URLSearchParams();for(const [k,v] of Object.entries(eventFilters))if(v)qs.set(k,v);
    qs.set('t',Date.now());
    const r=await fetch('/api/admin/events?'+qs.toString(),{cache:'no-store',credentials:'same-origin',signal:controller.signal}),j=await r.json().catch(()=>({}));
    if(!r.ok||!j.ok)throw Error(j.error||'Não foi possível carregar os eventos.');
    if(adminView!=='events')return;
    const sm=j.summary||{},rows=j.events||[],types=[...new Set((j.types||[]).map(x=>String(x.event_type||'')).filter(Boolean))].sort(),catLabel=x=>({order:'PEDIDO',payment:'PAGAMENTO',shipping:'ENVIO',email:'E-MAIL',system:'SISTEMA'}[String(x||'')]||String(x||'').toUpperCase()),typeLabel=x=>String(x||'').replace(/\./g,' · ').toUpperCase(),statusHtml=x=>{const st=String(x.status||''),sev=String(x.severity||'');const cls=(sev==='error'||['failed','expired','cancelled'].includes(st))?'bad':(sev==='success'||['approved','sent','created'].includes(st))?'ok':'warn';return '<span class="vaChip '+cls+'">'+esc(st.toUpperCase()||'INFO')+'</span>'},metaText=x=>Object.entries(x.metadata||{}).map(([k,v])=>String(k)+': '+String(v)).join(' · ');
    const typeOptions='<option value="">TODOS OS TIPOS</option>'+types.map(x=>'<option value="'+esc(x)+'" '+(eventFilters.eventType===x?'selected':'')+'>'+esc(typeLabel(x))+'</option>').join('');
    const table=rows.length?'<div style="overflow:auto"><table class="vaTable"><thead><tr><th>DATA</th><th>PEDIDO</th><th>EVENTO</th><th>CATEGORIA</th><th>STATUS</th><th>ORIGEM</th><th>DETALHE</th></tr></thead><tbody>'+rows.map(x=>{const meta=x.metadata||{},orderNumber=String(meta.orderNumber||'').replace(/^AUREA-/,'VALENZA-'),fallback=x.order_id?'#'+String(x.order_id).slice(-10):'—';return '<tr><td style="white-space:nowrap">'+dt(x.created_at)+'</td><td><b>'+esc(orderNumber||fallback)+'</b></td><td><b>'+esc(typeLabel(x.event_type))+'</b></td><td>'+esc(catLabel(x.category))+'</td><td>'+statusHtml(x)+'</td><td>'+esc(x.source||'worker')+'</td><td style="max-width:330px">'+esc(x.message||'')+(metaText(x)?'<br><small>'+esc(metaText(x))+'</small>':'')+'</td></tr>'}).join('')+'</tbody></table></div>':'<div class="vaEmpty">Nenhum evento encontrado com esses filtros. Os registros começam a partir da ativação da Central de Eventos.</div>';
    body.innerHTML='<div class="vaPanel" style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap"><div><h3 style="margin-bottom:5px">Central de Eventos</h3><p style="font-size:9px;color:#777;line-height:1.65;margin:0">Histórico técnico da operação. Ele registra o que aconteceu sem controlar PIX, cartão, estoque, frete ou e-mail. Se a gravação de um evento falhar, a venda continua normalmente.</p></div><button class="vaDeleteOne" type="button" id="vaEventsRefresh" style="color:#171513;border-color:#cfc6bd">ATUALIZAR</button></div><p id="vaEventsStatus" role="status" aria-live="polite" style="font-size:10px;color:#756653;margin:10px 0 0">Histórico atualizado às '+esc(new Date().toLocaleTimeString('pt-BR'))+'. '+rows.length+' registro(s) nesta consulta.</p></div><div class="vaMetrics"><div class="vaMetric"><span>TOTAL</span><b>'+Number(sm.total||0)+'</b><small>Desde a ativação</small></div><div class="vaMetric"><span>ÚLTIMAS 24H</span><b>'+Number(sm.last24h||0)+'</b><small>Eventos recentes</small></div><div class="vaMetric"><span>ERROS</span><b>'+Number(sm.errors||0)+'</b><small>Falha/erro registrado</small></div><div class="vaMetric"><span>PAGAMENTOS</span><b>'+Number(sm.payments||0)+'</b><small>Eventos</small></div><div class="vaMetric"><span>ENVIOS</span><b>'+Number(sm.shipping||0)+'</b><small>Eventos</small></div><div class="vaMetric"><span>E-MAILS</span><b>'+Number(sm.emails||0)+'</b><small>Eventos</small></div></div><div class="vaPanel" style="margin-bottom:12px"><h3>Filtros</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:7px"><input class="vaSearch" id="vaEventOrder" placeholder="ID do pedido" value="'+esc(eventFilters.orderId)+'"><select class="vaSearch" id="vaEventType">'+typeOptions+'</select><select class="vaSearch" id="vaEventCategory"><option value="">TODAS CATEGORIAS</option>'+['order','payment','shipping','email','system'].map(x=>'<option value="'+x+'" '+(eventFilters.category===x?'selected':'')+'>'+catLabel(x)+'</option>').join('')+'</select><select class="vaSearch" id="vaEventStatus"><option value="">TODOS STATUS</option>'+['created','pending','approved','failed','expired','cancelled','sent','prepared'].map(x=>'<option value="'+x+'" '+(eventFilters.status===x?'selected':'')+'>'+x.toUpperCase()+'</option>').join('')+'</select><input class="vaSearch" id="vaEventDate" type="date" value="'+esc(eventFilters.date)+'"></div><div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:9px"><button class="ccBtn" id="vaEventsApply">APLICAR FILTROS</button><button class="vaDeleteOne" id="vaEventsClear" style="color:#171513;border-color:#cfc6bd">LIMPAR</button></div></div><div class="vaPanel"><h3>Histórico operacional</h3>'+table+'</div>';
    const readFilters=()=>{eventFilters.orderId=String(document.getElementById('vaEventOrder')?.value||'').trim();eventFilters.eventType=String(document.getElementById('vaEventType')?.value||'');eventFilters.category=String(document.getElementById('vaEventCategory')?.value||'');eventFilters.status=String(document.getElementById('vaEventStatus')?.value||'');eventFilters.date=String(document.getElementById('vaEventDate')?.value||'')};
    const apply=document.getElementById('vaEventsApply');if(apply)apply.onclick=()=>{readFilters();renderEvents()};
    const clear=document.getElementById('vaEventsClear');if(clear)clear.onclick=()=>{for(const k of Object.keys(eventFilters))eventFilters[k]='';renderEvents()};
    const refresh=document.getElementById('vaEventsRefresh');if(refresh)refresh.onclick=()=>{readFilters();renderEvents()};
    const order=document.getElementById('vaEventOrder');if(order)order.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();readFilters();renderEvents()}};
   }catch(e){if(adminView==='events'){
    const message=e?.name==='AbortError'?'A consulta demorou mais que o esperado. Confira sua conexão e tente novamente.':adminErrorMessage(e,'Não foi possível carregar a Central de Eventos agora.');
    const currentStatus=document.getElementById('vaEventsStatus');
    if(currentStatus){currentStatus.textContent='Não foi possível atualizar. '+message+' O histórico anterior foi mantido.';currentStatus.style.color='#8b403a'}
    else{body.innerHTML='<div class="vaPanel"><h3>Central de Eventos</h3><div class="vaEmpty">'+esc(message)+'<br><br><button class="ccBtn" id="vaEventsRetry">TENTAR NOVAMENTE</button></div></div>';const b=document.getElementById('vaEventsRetry');if(b)b.onclick=renderEvents}}}
   finally{clearTimeout(timeout);eventsBusy=false;if(adminView==='events')for(const id of ['vaEventsRefresh','vaEventsApply','vaEventsClear']){const button=document.getElementById(id);if(button){button.disabled=false;if(id==='vaEventsRefresh')button.textContent='ATUALIZAR'}}}
  };
  renderEvents();return
 }

 if(adminView==='emails'){
  body.innerHTML='<div class="vaPanel"><h3>E-mails automáticos</h3><div class="vaEmpty">Carregando histórico...</div></div>';
  let emailsBusy=false;
  const renderEmails=async()=>{
   if(emailsBusy)return;
   emailsBusy=true;
   const refreshButton=document.getElementById('vaEmailRefresh'),refreshStatus=document.getElementById('vaEmailRefreshStatus');
   if(refreshButton){refreshButton.disabled=true;refreshButton.textContent='ATUALIZANDO...'}
   if(refreshStatus){refreshStatus.style.color='#756653';refreshStatus.textContent='Consultando o histórico de e-mails...'}
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000);
   try{
    const r=await fetch('/api/admin/emails/status?t='+Date.now(),{cache:'no-store',credentials:'same-origin',signal:controller.signal}),j=await r.json().catch(()=>({}));
    if(!r.ok||!j.ok)throw Error(j.error||'Não foi possível carregar os e-mails.');
    if(adminView!=='emails')return;
    const c=j.counts||{},rows=j.rows||[],eventLabel=k=>({order_received:'PEDIDO RECEBIDO',payment_confirmed:'PAGAMENTO CONFIRMADO',payment_failed:'PAGAMENTO ENCERRADO',shipment_prepared:'POSTAGEM PREPARADA',in_transit:'EM TRÂNSITO',out_for_delivery:'SAIU PARA ENTREGA',delivered:'ENTREGUE'}[String(k||'')]||String(k||'').toUpperCase()),statusChip=x=>String(x.status)==='sent'?'<span class="vaChip ok">ENVIADO</span>':String(x.status)==='failed'?'<span class="vaChip bad">FALHOU</span>':'<span class="vaChip warn">PENDENTE</span>';
    const table=rows.length?'<div style="overflow:auto"><table class="vaTable"><thead><tr><th>PEDIDO</th><th>EVENTO</th><th>DESTINATÁRIO</th><th>STATUS</th><th>TENTATIVAS</th><th>DATA</th><th>DETALHE</th></tr></thead><tbody>'+rows.map(x=>'<tr><td><b>'+esc(String(x.order_number||x.order_id||'').replace(/^AUREA-/,'VALENZA-'))+'</b></td><td>'+esc(eventLabel(x.event_key))+'</td><td>'+esc(x.recipient||'—')+'</td><td>'+statusChip(x)+'</td><td>'+Number(x.attempts||0)+'</td><td>'+dt(x.sent_at||x.updated_at||x.created_at)+'</td><td>'+(x.last_error?'<span style="color:#8b403a">'+esc(x.last_error)+'</span>':esc(x.subject||'—'))+'</td></tr>').join('')+'</tbody></table></div>':'<div class="vaEmpty">Ainda não houve disparos operacionais para clientes reais.</div>';
    body.innerHTML='<div class="vaPanel" style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap"><div><h3 style="margin-bottom:5px">E-mails automáticos</h3><p style="font-size:9px;color:#777;line-height:1.65;margin:0">Sequência operacional com trava contra duplicidade e novas tentativas automáticas. O cliente recebe mensagens conforme o pedido muda de etapa.</p></div><div>'+(j.resend?'<span class="vaChip ok">RESEND ATIVO</span>':'<span class="vaChip bad">RESEND INATIVO</span>')+'</div></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="ccBtn" id="vaEmailTest">ENVIAR E-MAIL DE TESTE</button><button class="vaDeleteOne" type="button" id="vaEmailRefresh" style="color:#171513;border-color:#cfc6bd">ATUALIZAR</button></div><div id="vaEmailRefreshStatus" role="status" aria-live="polite" style="font-size:10px;color:#756653;margin-top:8px">Histórico atualizado às '+esc(new Date().toLocaleTimeString('pt-BR'))+'. '+Number(c.total||0)+' e-mail(s) operacional(is) registrado(s). Nenhum e-mail foi disparado por esta consulta.</div><div id="vaEmailMsg" style="font-size:9px;color:#777;margin-top:8px"></div></div><div class="vaMetrics"><div class="vaMetric"><span>TOTAL</span><b>'+Number(c.total||0)+'</b><small>Eventos registrados</small></div><div class="vaMetric"><span>ENVIADOS</span><b>'+Number(c.sent||0)+'</b><small>Concluídos</small></div><div class="vaMetric"><span>PENDENTES</span><b>'+Number(c.pending||0)+'</b><small>Retry automático</small></div><div class="vaMetric"><span>FALHAS</span><b>'+Number(c.failed||0)+'</b><small>Até 5 tentativas</small></div></div><div class="vaPanel" style="margin-bottom:12px"><h3>Fluxo configurado</h3><div class="vaList"><div class="vaRow"><div><b>Pedido recebido</b><br><small>PIX aguardando ou pagamento em processamento</small></div><div>✓</div></div><div class="vaRow"><div><b>Pagamento confirmado</b><br><small>Início da preparação do pedido</small></div><div>✓</div></div><div class="vaRow"><div><b>Pagamento recusado / PIX expirado</b><br><small>Orientação para nova tentativa</small></div><div>✓</div></div><div class="vaRow"><div><b>Postagem preparada</b><br><small>Etiqueta/rastreio criado sem dizer que já está em trânsito</small></div><div>✓</div></div><div class="vaRow"><div><b>Em trânsito / saiu para entrega / entregue</b><br><small>Modelos prontos para o rastreio automático da etapa 4 disparar</small></div><div>PRONTO</div></div></div></div><div class="vaPanel"><h3>Histórico de envios</h3>'+table+'</div>';
    const refresh=document.getElementById('vaEmailRefresh');if(refresh)refresh.onclick=renderEmails;
    const test=document.getElementById('vaEmailTest');if(test)test.onclick=async()=>{const msg=document.getElementById('vaEmailMsg');test.disabled=true;test.textContent='ENVIANDO...';if(msg){msg.style.color='#777';msg.textContent='Enviando teste pelo Resend...'}try{const rr=await fetch('/api/admin/emails/test',{method:'POST',credentials:'same-origin'}),x=await rr.json().catch(()=>({}));if(!rr.ok||!x.ok)throw Error(x.error||'Não foi possível enviar.');if(msg){msg.style.color='#326746';msg.textContent='Teste enviado para '+String(x.recipient||'seu e-mail')+'.'}test.textContent='TESTE ENVIADO'}catch(e){test.disabled=false;test.textContent='ENVIAR E-MAIL DE TESTE';if(msg){msg.style.color='#8b403a';msg.textContent=adminErrorMessage(e,'Não foi possível enviar o teste agora.')}}};
   }catch(e){if(adminView==='emails'){
    const message=e?.name==='AbortError'?'A consulta demorou mais que o esperado. Confira sua conexão e tente novamente.':adminErrorMessage(e,'Não foi possível carregar os e-mails agora.');
    const currentStatus=document.getElementById('vaEmailRefreshStatus');
    if(currentStatus){currentStatus.style.color='#8b403a';currentStatus.textContent='Não foi possível atualizar. '+message+' O histórico anterior foi mantido.'}
    else{body.innerHTML='<div class="vaPanel"><h3>E-mails automáticos</h3><div class="vaEmpty">'+esc(message)+'<br><br><button class="ccBtn" id="vaEmailRetry">TENTAR NOVAMENTE</button></div></div>';const b=document.getElementById('vaEmailRetry');if(b)b.onclick=renderEmails}}}
   finally{clearTimeout(timeout);emailsBusy=false;if(adminView==='emails'){const button=document.getElementById('vaEmailRefresh');if(button){button.disabled=false;button.textContent='ATUALIZAR'}}}
  };
  renderEmails();return
 }

 if(adminView==='report'){
  body.innerHTML='<div class="vaPanel"><h3>Relatório diário</h3><div class="vaEmpty">Montando o resumo de hoje...</div></div>';
  let reportBusy=false;
  const renderReport=async()=>{
   if(reportBusy)return;
   reportBusy=true;
   const refreshButton=document.getElementById('vaReportRefresh'),refreshStatus=document.getElementById('vaReportRefreshStatus');
   if(refreshButton){refreshButton.disabled=true;refreshButton.textContent='ATUALIZANDO...'}
   if(refreshStatus){refreshStatus.style.color='#756653';refreshStatus.textContent='Consultando os dados atuais do relatório...'}
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000);
   try{
    const r=await fetch('/api/admin/report/daily?t='+Date.now(),{cache:'no-store',credentials:'same-origin',signal:controller.signal}),j=await r.json().catch(()=>({}));
    if(!r.ok||!j.ok)throw Error(j.error||'Não foi possível carregar o relatório.');
    if(adminView!=='report')return;
    const q=j.report||{},sales=q.sales||{},pay=q.payments||{},pending=q.pending||{},stock=q.stock||{},top=q.topProducts||[],alerts=q.alerts?.items||[],delivery=j.delivery||{},schedule=j.schedule||{},date=String(q.date||'').split('-').reverse().join('/');
    const deliveryState=String(delivery.status||'')==='sent'?'<span class="vaChip ok">ENVIADO</span>':String(delivery.status||'')==='failed'?'<span class="vaChip bad">FALHOU</span>':'<span class="vaChip warn">AGUARDANDO</span>';
    const topTable=top.length?'<div style="overflow:auto"><table class="vaTable"><thead><tr><th>PRODUTO</th><th>UN.</th><th>VALOR</th></tr></thead><tbody>'+top.map(x=>'<tr><td><b>'+esc(x.name||x.product_id)+'</b><br><small>'+esc(x.brand||'')+'</small></td><td>'+Number(x.units||0)+'</td><td><b>'+money(x.value)+'</b></td></tr>').join('')+'</tbody></table></div>':'<div class="vaEmpty">Nenhum produto vendido hoje.</div>';
    const stockRows=(stock.attention||[]).length?'<div class="vaList">'+stock.attention.map(x=>'<div class="vaRow"><div><b>'+esc(x.name||x.product_id)+'</b><br><small>'+esc(x.brand||'')+'</small></div><div style="text-align:right"><b>'+Number(x.stock||0)+' un.</b><br><small>'+(x.state==='out'?'ESGOTADO':x.state==='critical'?'CRÍTICO':'REPOR')+'</small></div></div>').join('')+'</div>':'<div class="vaEmpty">Nenhuma reposição necessária.</div>';
    const alertRows=alerts.length?'<div class="vaAlertList">'+alerts.map(x=>'<div class="vaAlert '+esc(x.severity||'info')+'"><div><b>'+esc(x.title||'Alerta')+'</b><p>'+esc(x.message||'')+'</p></div><time>'+dt(x.created_at)+'</time></div>').join('')+'</div>':'<div class="vaEmpty">Nenhum alerta operacional registrado hoje.</div>';
    body.innerHTML='<div class="vaPanel" style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap"><div><h3 style="margin-bottom:5px">Relatório diário · '+esc(date)+'</h3><p style="font-size:9px;color:#777;line-height:1.6;margin:0">Enviado automaticamente uma vez por dia às <b>'+Number(schedule.hour||20)+':00</b> (horário de Brasília) para '+esc((schedule.recipients||[]).join(', ')||'os administradores')+'. Contas administrativas/testes não entram nas vendas.</p></div><div>'+deliveryState+(delivery.sent_at?'<br><small style="font-size:8px;color:#777">Último envio: '+dt(delivery.sent_at)+'</small>':'')+'</div></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="ccBtn" id="vaReportSend">ENVIAR AGORA</button><button class="vaDeleteOne" type="button" id="vaReportRefresh" style="color:#171513;border-color:#cfc6bd">ATUALIZAR PRÉVIA</button></div><div id="vaReportRefreshStatus" role="status" aria-live="polite" style="font-size:10px;color:#756653;margin-top:8px">Prévia atualizada às '+esc(new Date().toLocaleTimeString('pt-BR'))+'. Os dados foram consultados novamente; nenhum e-mail foi enviado.</div><div id="vaReportMsg" style="font-size:9px;color:#777;margin-top:8px">'+(delivery.last_error?'Último erro: '+esc(delivery.last_error):'')+'</div></div><div class="vaMetrics"><div class="vaMetric"><span>VENDAS PAGAS</span><b>'+Number(sales.paid||0)+'</b><small>Hoje</small></div><div class="vaMetric"><span>FATURAMENTO</span><b>'+money(sales.revenue)+'</b><small>Hoje</small></div><div class="vaMetric"><span>TICKET MÉDIO</span><b>'+money(sales.averageTicket)+'</b><small>Hoje</small></div><div class="vaMetric"><span>PENDENTES</span><b>'+Number(pending.ordersNow||0)+'</b><small>Agora</small></div><div class="vaMetric"><span>PIX</span><b>'+Number(pay.pixOrders||0)+'</b><small>'+money(pay.pixRevenue)+'</small></div><div class="vaMetric"><span>CARTÃO</span><b>'+Number(pay.cardOrders||0)+'</b><small>'+money(pay.cardRevenue)+'</small></div><div class="vaMetric"><span>AGUARDANDO ENVIO</span><b>'+Number(pending.awaitingShipping||0)+'</b><small>Vendas pagas</small></div><div class="vaMetric"><span>ESTOQUE</span><b>'+Number(stock.units||0)+' un.</b><small>'+Number(stock.out||0)+' esgotado · '+Number(stock.critical||0)+' crítico · '+Number(stock.reorder||0)+' repor</small></div></div><div class="vaGrid"><div class="vaPanel"><h3>Produtos vendidos hoje</h3>'+topTable+'</div><div class="vaPanel"><h3>Reposição</h3>'+stockRows+'</div></div><div class="vaPanel" style="margin-top:12px"><h3>Alertas do dia</h3>'+alertRows+'</div>';
    const refresh=document.getElementById('vaReportRefresh');if(refresh)refresh.onclick=renderReport;
    const send=document.getElementById('vaReportSend');if(send)send.onclick=async()=>{if(!confirm('Enviar o relatório de hoje agora para os administradores?'))return;const msg=document.getElementById('vaReportMsg');send.disabled=true;send.textContent='ENVIANDO...';if(msg){msg.style.color='#777';msg.textContent='Enviando pelo Resend...'}try{const rr=await fetch('/api/admin/report/daily/send',{method:'POST',credentials:'same-origin'}),x=await rr.json().catch(()=>({}));if(!rr.ok||!x.ok)throw Error(x.error||'Não foi possível enviar.');if(msg){msg.style.color='#326746';msg.textContent='Relatório enviado com sucesso.'}await loadDashboard();adminView='report';renderAdminBody()}catch(e){send.disabled=false;send.textContent='ENVIAR AGORA';if(msg){msg.style.color='#8b403a';msg.textContent=adminErrorMessage(e,'Não foi possível enviar o relatório agora.')}}};
   }catch(e){if(adminView==='report'){
    const message=e?.name==='AbortError'?'A consulta demorou mais que o esperado. Confira sua conexão e tente novamente.':adminErrorMessage(e,'Não foi possível montar o relatório agora.');
    const currentStatus=document.getElementById('vaReportRefreshStatus');
    if(currentStatus){currentStatus.style.color='#8b403a';currentStatus.textContent='Não foi possível atualizar. '+message+' A prévia anterior foi mantida.'}
    else{body.innerHTML='<div class="vaPanel"><h3>Relatório diário</h3><div class="vaEmpty">'+esc(message)+'<br><br><button class="ccBtn" id="vaReportRetry">TENTAR NOVAMENTE</button></div></div>';const b=document.getElementById('vaReportRetry');if(b)b.onclick=renderReport}}}
   finally{clearTimeout(timeout);reportBusy=false;if(adminView==='report'){const button=document.getElementById('vaReportRefresh');if(button){button.disabled=false;button.textContent='ATUALIZAR PRÉVIA'}}}
  };
  renderReport();return
 }

 if(adminView==='finance'){
  const f=d.finance||{},daily=f.daily||[],p=f.profit||{},profitProducts=p.products||[];
  const cards=[
   ['Hoje',money(f.revenueToday),Number(f.paidToday||0)+' venda(s)'],
   ['7 dias',money(f.revenue7d),Number(f.paid7d||0)+' venda(s)'],
   ['30 dias',money(f.revenue30d),Number(f.paid30d||0)+' venda(s)'],
   ['Total real',money(f.revenueAll),Number(f.paidAll||0)+' venda(s)'],
   ['Lucro bruto 30d',money(p.grossProfit30d),Number(p.grossMargin30d||0).toLocaleString('pt-BR',{maximumFractionDigits:2})+'% de margem'],
   ['Cobertura de custo',Number(p.costCoverage30d||0).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%',Number(p.missingCostUnits30d||0)+' un. sem custo'],
   ['PIX 30d',money(f.pixRevenue30d),Number(f.pixOrders30d||0)+' venda(s)'],
   ['Cartão 30d',money(f.cardRevenue30d),Number(f.cardOrders30d||0)+' venda(s)']
  ];
  const profitTable=profitProducts.length?'<div style="overflow:auto"><table class="vaTable"><thead><tr><th>PRODUTO</th><th>UN.</th><th>RECEITA</th><th>CUSTO</th><th>LUCRO BRUTO</th><th>MARGEM</th></tr></thead><tbody>'+profitProducts.map(x=>{const rev=Number(x.revenue||0),profit=Number(x.profit||0),margin=rev?profit/rev*100:0;return'<tr><td><b>'+esc(x.name||x.product_id)+'</b><br><small>'+esc(x.brand||'')+'</small></td><td>'+Number(x.units||0)+'</td><td><b>'+money(rev)+'</b></td><td>'+money(x.cost)+'</td><td><b>'+money(profit)+'</b></td><td>'+margin.toLocaleString('pt-BR',{maximumFractionDigits:2})+'%</td></tr>'}).join('')+'</tbody></table></div>':'<div class="vaEmpty">Cadastre o custo unitário dos produtos na aba PRODUTOS para começar a medir lucro e margem.</div>';
  body.innerHTML='<div class="vaPanel" style="margin-bottom:12px"><h3>Financeiro</h3><p style="font-size:9px;color:#777;line-height:1.6;margin:0">Vendas da conta administrativa/testes são excluídas. O lucro bruto considera a receita dos produtos vendidos menos o custo unitário cadastrado em PRODUTOS. Não desconta taxas do Mercado Pago, impostos ou outras despesas não incluídas no custo informado.</p>'+(Number(f.testPaidIgnored||0)?'<p style="font-size:9px;color:#8a602b;margin:8px 0 0"><b>'+Number(f.testPaidIgnored||0)+' pagamento(s) de teste ignorado(s) nos indicadores.</b></p>':'')+'</div><div class="vaMetrics">'+cards.map(x=>'<div class="vaMetric"><span>'+esc(x[0])+'</span><b>'+esc(x[1])+'</b><small>'+esc(x[2])+'</small></div>').join('')+'</div><div class="vaGrid"><div class="vaPanel"><h3>Últimos 7 dias</h3>'+(daily.length?'<div class="vaList">'+daily.map(x=>'<div class="vaRow"><div><b>'+esc((()=>{try{return new Date(String(x.day)+'T12:00:00').toLocaleDateString('pt-BR')}catch{return x.day}})())+'</b><br><small>'+Number(x.paid_orders||0)+' venda(s)</small></div><div><b>'+money(x.revenue)+'</b></div></div>').join('')+'</div>':'<div class="vaEmpty">Ainda sem vendas reais nos últimos 7 dias.</div>')+'</div><div class="vaPanel"><h3>Resumo de margem</h3><div class="vaList"><div class="vaRow"><div><b>Receita com custo conhecido · 30d</b></div><div><b>'+money(p.knownRevenue30d)+'</b></div></div><div class="vaRow"><div><b>Custo dos produtos · 30d</b></div><div><b>'+money(p.knownCost30d)+'</b></div></div><div class="vaRow"><div><b>Lucro bruto estimado · 30d</b></div><div><b>'+money(p.grossProfit30d)+'</b></div></div><div class="vaRow"><div><b>Margem bruta</b></div><div><b>'+Number(p.grossMargin30d||0).toLocaleString('pt-BR',{maximumFractionDigits:2})+'%</b></div></div></div></div></div><div class="vaPanel" style="margin-top:12px"><h3>Lucro por produto · últimos 30 dias</h3>'+profitTable+'</div>';
  return
 }
 if(adminView==='shipping'){
  const s=d.shipping||{},rows=s.rows||[];
  const cards=[['Entrega local',s.localDelivery||0,'Sem EnvioEcom'],['Aguardando postagem',s.awaiting||0,'Venda paga sem postagem'],['Preparando',s.preparing||0,'Envio em criação'],['Postagem criada',s.created||0,'EnvioEcom'],['Etiqueta pronta',s.labelReady||0,'Disponível'],['Rastreio',s.tracking||0,'Código disponível']];
  const table=rows.length?'<div style="overflow:auto"><table class="vaTable"><thead><tr><th>PEDIDO</th><th>CLIENTE</th><th>DESTINO</th><th>TRANSPORTADORA</th><th>STATUS ENVIO</th><th>RASTREIO</th><th>DATA</th></tr></thead><tbody>'+rows.map(x=>{const code=String(x.barcode||x.tracking_code||'').trim(),created=String(x.shipping_id||code).trim(),local=String(x.shipping_carrier||x.carrier||'')==='Entrega local Valenza',state=local?'<span class="vaChip ok">ENTREGA LOCAL</span>':created?(Number(x.label_ready)?'<span class="vaChip ok">ETIQUETA PRONTA</span>':'<span class="vaChip ok">POSTAGEM CRIADA</span>'):(x.lock_state?'<span class="vaChip warn">PREPARANDO</span>':'<span class="vaChip warn">AGUARDANDO</span>'),carrier=esc(x.shipping_carrier||x.carrier||'—'),dest=[x.city,x.state].filter(Boolean).join(' / ')||'—';return '<tr><td><b>VALENZA-'+esc(String(x.order_number||x.id||'').slice(-8).toUpperCase())+'</b></td><td>'+esc(x.customer_name||'—')+'<br><small>'+esc(x.email||'')+'</small></td><td>'+esc(dest)+'<br><small>'+esc(x.cep||'')+'</small></td><td>'+carrier+'</td><td>'+state+'</td><td>'+(code?'<b>'+esc(code)+'</b><br><button class="vaDeleteOne vaCopyTrack" data-code="'+esc(code)+'">COPIAR</button>':'—')+'</td><td>'+dt(x.created_at)+'</td></tr>'}).join('')+'</tbody></table></div>':'<div class="vaEmpty">Nenhum envio de cliente real ainda.</div>';
  body.innerHTML='<div class="vaPanel" style="margin-bottom:12px"><h3>Envios</h3><p style="font-size:9px;color:#777;line-height:1.6;margin:0">Acompanhamento operacional do EnvioEcom. Esta tela não cria nem altera postagens; apenas mostra o estado salvo pelo fluxo automático.</p></div><div class="vaMetrics">'+cards.map(x=>'<div class="vaMetric"><span>'+esc(x[0])+'</span><b>'+esc(x[1])+'</b><small>'+esc(x[2])+'</small></div>').join('')+'</div><div class="vaPanel"><h3>Pedidos para expedição</h3>'+table+'</div>';
  document.querySelectorAll('.vaCopyTrack').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(b.dataset.code||'');b.textContent='COPIADO';setTimeout(()=>b.textContent='COPIAR',1200)}catch{alert('Não foi possível copiar o rastreio.')}});
  return
 }
 if(adminView==='orders'){
  const rows=d.recentOrders||[],deletable=rows.filter(x=>x.delete_allowed).length;
  body.innerHTML='<div class="vaPanel" style="margin-bottom:12px"><h3>Gerenciar pedidos</h3><p style="font-size:10px;color:#777;line-height:1.6;margin:0 0 12px">Aqui você pode limpar somente os pedidos da sua própria conta usados em testes. Pedidos de clientes reais, pagamentos ainda ativos e qualquer pedido com postagem criada ou em preparação no EnvioEcom ficam bloqueados automaticamente.</p><div class="vaOrderTools"><button id="vaSelectAll">'+(deletable?'SELECIONAR APAGÁVEIS':'NENHUM TESTE APAGÁVEL')+'</button><button class="danger" id="vaDeleteSelected" '+(deletable?'':'disabled')+'>APAGAR SELECIONADOS</button><span style="font-size:9px;color:#888">Arquivados de segurança: '+Number(m.deletedTestOrders||0)+'</span></div><input class="vaSearch" id="vaSearch" placeholder="Buscar pedido, cliente, e-mail ou status..."><div id="vaOrders">'+orderTable(rows,true)+'</div></div>';
  const search=document.getElementById('vaSearch');if(search)search.oninput=e=>{const q=e.target.value.toLowerCase();document.querySelectorAll('#vaOrders tbody tr').forEach(r=>r.style.display=!q||r.textContent.toLowerCase().includes(q)?'':'none')};
  const allBtn=document.getElementById('vaSelectAll');if(allBtn&&deletable)allBtn.onclick=selectAllDeletableOrders;
  const delBtn=document.getElementById('vaDeleteSelected');if(delBtn)delBtn.onclick=()=>openAdminDeleteConfirm(selectedTestOrderIds());
  document.querySelectorAll('[data-delete-one]').forEach(b=>b.onclick=()=>openAdminDeleteConfirm([b.dataset.deleteOne]));
  return
 }
 if(adminView==='customers'){
  const rows=d.recentCustomers||[];
  body.innerHTML='<div class="vaPanel"><h3>Clientes cadastrados</h3><p style="font-size:10px;color:#777;line-height:1.6;margin:0 0 12px">Cadastros ainda não confirmados aparecem como PENDENTE por até 24 horas. Se o e-mail não for confirmado nesse prazo, o cadastro pendente é removido automaticamente, desde que não tenha pedido vinculado. Um novo envio de confirmação renova esse prazo.</p>'+(rows.length?'<div style="overflow:auto"><table class="vaTable"><thead><tr><th>NOME</th><th>E-MAIL</th><th>TELEFONE / WHATSAPP</th><th>CONFIRMAÇÃO</th><th>ACESSO</th><th>CADASTRO</th></tr></thead><tbody>'+rows.map(x=>'<tr><td><b>'+esc(x.name)+'</b></td><td>'+esc(x.email)+'</td><td>'+(/^[0-9]{10,11}$/.test(String(x.phone||'').replace(/\D/g,''))?'<div class="vaCustomerPhone"><span class="vaCustomerNumber">'+esc(String(x.phone).replace(/\D/g,'').replace(/^(\d{2})(\d{4,5})(\d{4})$/,'($1) $2-$3'))+'</span><a class="ccBtn vaCustomerWhatsapp" target="_blank" rel="noopener noreferrer" href="https://wa.me/55'+String(x.phone).replace(/\D/g,'')+'" title="Tentar abrir WhatsApp; cadastro no aplicativo não verificado">ABRIR WHATSAPP</a></div>':esc(x.phone||'Não informado'))+'</td><td>'+(Number(x.email_verified)?'<span class="vaChip ok">CONFIRMADO</span>':'<span class="vaChip warn">PENDENTE · 24H</span>')+'</td><td>'+(Number(x.is_admin)?'<span class="vaChip ok">ADMIN</span>':(Number(x.email_verified)?'<button class="ccBtn vaGrantAdmin" data-email="'+esc(x.email)+'" data-name="'+esc(x.name)+'">ATIVAR ADMIN</button>':'—'))+'</td><td>'+dt(x.created_at)+'</td></tr>').join('')+'</tbody></table></div>':'<div class="vaEmpty">Nenhum cliente.</div>')+'</div>';
  document.querySelectorAll('.vaGrantAdmin').forEach(b=>b.onclick=()=>grantAdminMember(b.dataset.email,b.dataset.name));
  return
}
 if(adminView==='stock'){
  const p=(()=>{try{return Object.fromEntries((Array.isArray(CATALOG)?CATALOG:[]).map(x=>[String(x.id),x]))}catch{return{}}})(),disabled=new Set((d.disabledProducts||[]).map(x=>String(x.product_id))),smart=d.stockIntelligence||{},reorderThreshold=Number(smart.reorderThreshold||10),criticalThreshold=Number(smart.criticalThreshold||2),rows=(d.inventory||[]).filter(x=>!disabled.has(String(x.product_id))).map(x=>{const q=p[String(x.product_id)]||{},stock=Math.max(0,Number(x.stock||0)),state=stock<=0?'out':stock<=criticalThreshold?'critical':stock<=reorderThreshold?'reorder':'healthy';return {...x,name:q.name||x.product_id,brand:q.brand||'—',stock,state}}),priority={out:0,critical:1,reorder:2,healthy:3};
  rows.sort((a,b)=>(priority[a.state]??9)-(priority[b.state]??9)||a.stock-b.stock||String(a.name).localeCompare(String(b.name),'pt-BR'));
  const out=rows.filter(x=>x.state==='out').length,critical=rows.filter(x=>x.state==='critical').length,reorder=rows.filter(x=>x.state==='reorder').length,healthy=rows.filter(x=>x.state==='healthy').length,restock=rows.filter(x=>x.state!=='healthy');
  const status=x=>x.state==='out'?'<span class="vaChip bad">ESGOTADO</span>':x.state==='critical'?'<span class="vaChip warn">CRÍTICO</span>':x.state==='reorder'?'<span class="vaChip warn">REPOR</span>':'<span class="vaChip ok">OK</span>';
  const table=arr=>arr.length?'<div style="overflow:auto"><table class="vaTable"><thead><tr><th>PRODUTO</th><th>MARCA</th><th>ESTOQUE</th><th>PRIORIDADE</th><th>ATUALIZADO</th></tr></thead><tbody>'+arr.map(x=>'<tr><td><b>'+esc(x.name)+'</b></td><td>'+esc(x.brand)+'</td><td><b>'+x.stock+' un.</b></td><td>'+status(x)+'</td><td>'+dt(x.updated_at)+'</td></tr>').join('')+'</tbody></table></div>':'<div class="vaEmpty">Nenhum produto nesta faixa.</div>';
  body.innerHTML='<div class="vaPanel" style="margin-bottom:12px"><h3>Estoque inteligente</h3><p style="font-size:9px;color:#777;line-height:1.65;margin:0">A reposição é sinalizada automaticamente quando o estoque chega a <b>'+reorderThreshold+' unidades ou menos</b>. De 1 a '+criticalThreshold+' unidades fica como crítico; em 0 fica esgotado. Quando o estoque volta acima do limite, o alerta pendente é encerrado automaticamente.</p></div><div class="vaMetrics"><div class="vaMetric"><span>OK</span><b>'+healthy+'</b><small>Acima de '+reorderThreshold+'</small></div><div class="vaMetric"><span>REPOR</span><b>'+reorder+'</b><small>3–'+reorderThreshold+' unidades</small></div><div class="vaMetric"><span>CRÍTICO</span><b>'+critical+'</b><small>1–'+criticalThreshold+' unidades</small></div><div class="vaMetric"><span>ESGOTADOS</span><b>'+out+'</b><small>0 unidade</small></div></div><div class="vaPanel" style="margin-bottom:12px;border:1px solid #cdbca8"><h3>Reposição necessária</h3>'+table(restock)+'</div><div class="vaPanel"><h3>Todos os produtos</h3>'+table(rows)+'</div>';
  return
 }
 if(adminView==='prices'){
  const catalog=(()=>{try{return Array.isArray(CATALOG)?CATALOG.filter(x=>x.active!==false):[]}catch{return[]}})(),settingsMap=Object.fromEntries((d.productSettings||[]).map(x=>[String(x.product_id),x]));
  const rows=catalog.map(q=>{const s=settingsMap[String(q.id)]||{},price=Number(s.price_override??q.basePrice??q.regularPrice??q.price??0),pix=Math.floor((Math.round(price*100)*95+50)/100)/100,card3x=Number((price/3).toFixed(2));return {...q,price,pix,card3x}}).sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'pt-BR'));
  const parseMoney=v=>{let s=String(v||'').trim().replace(/\s/g,'').replace(/^R\$/i,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');const n=Number(s);return Number.isFinite(n)?n:NaN};
  const render=arr=>arr.length?'<div style="overflow:auto"><table class="vaTable"><thead><tr><th>PERFUME</th><th>PREÇO NORMAL</th><th>PIX -5%</th><th>3X SEM JUROS</th><th>NOVO PREÇO</th><th>AÇÃO</th></tr></thead><tbody>'+arr.map(x=>'<tr><td><b>'+esc(x.name||x.id)+'</b><br><small>'+esc(x.brand||'—')+' · '+esc(x.type||'Perfume')+'</small></td><td><b>'+money(x.price)+'</b></td><td><b>'+money(x.pix)+'</b></td><td>3x de '+money(x.card3x)+'</td><td><input class="vaQuickPriceInput" data-id="'+esc(x.id)+'" value="'+Number(x.price).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+'" inputmode="decimal" style="width:118px;padding:9px;border:1px solid #d8d1ca"></td><td><button class="ccBtn vaQuickPriceSave" data-id="'+esc(x.id)+'" style="padding:9px 11px">SALVAR PREÇO</button><div class="vaQuickPriceMsg" data-id="'+esc(x.id)+'" style="font-size:8px;color:#777;margin-top:5px;max-width:190px"></div></td></tr>').join('')+'</tbody></table></div>':'<div class="vaEmpty">Nenhum produto encontrado.</div>';
  body.innerHTML='<div class="vaPanel" style="margin-bottom:12px;border:1px solid #cdbca8"><h3>Preços normais da loja</h3><p style="font-size:9px;color:#666;line-height:1.7;margin:0"><b>Isto NÃO é promoção.</b> O valor salvo vira o preço normal do perfume e passa a valer na vitrine, carrinho, página do produto, PIX com 5% de desconto, cartão e checkout. O servidor reconfirma o valor antes de criar qualquer pagamento.</p></div><div class="vaPanel"><input class="vaSearch" id="vaPriceSearch" placeholder="Buscar perfume, marca ou linha..."><div id="vaPriceCount" style="font-size:9px;color:#777;margin:-4px 0 10px">'+rows.length+' perfume(s)</div><div id="vaPriceRows">'+render(rows)+'</div></div>';
  const bind=box=>box.querySelectorAll('.vaQuickPriceSave').forEach(btn=>btn.onclick=async()=>{const id=btn.dataset.id,input=box.querySelector('.vaQuickPriceInput[data-id="'+CSS.escape(id)+'"]'),msg=box.querySelector('.vaQuickPriceMsg[data-id="'+CSS.escape(id)+'"]'),price=parseMoney(input?.value);if(!Number.isFinite(price)||price<=0){if(msg){msg.style.color='#8b403a';msg.textContent='Informe um valor válido.'}return}const oldText=btn.textContent;btn.disabled=true;btn.textContent='SALVANDO...';if(msg){msg.style.color='#777';msg.textContent='Atualizando toda a loja...'}try{const r=await fetch('/api/admin/prices/update',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({productId:id,price})}),j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw Error(j.error||'Não foi possível atualizar o preço.');if(typeof window.refreshProductPromotions==='function')await window.refreshProductPromotions({redraw:true});await loadDashboard();adminView='prices';renderAdminBody();if(typeof window.valenzaNotice==='function')window.valenzaNotice(j.message||'Preço normal atualizado.')}catch(e){btn.disabled=false;btn.textContent=oldText;if(msg){msg.style.color='#8b403a';msg.textContent=adminErrorMessage(e,'Não foi possível atualizar o preço agora.')}}});
  const search=document.getElementById('vaPriceSearch'),box=document.getElementById('vaPriceRows'),count=document.getElementById('vaPriceCount');bind(box);if(search&&box)search.oninput=()=>{const q=search.value.trim().toLowerCase(),filtered=!q?rows:rows.filter(x=>[x.name,x.brand,x.type,x.id].some(v=>String(v||'').toLowerCase().includes(q)));box.innerHTML=render(filtered);if(count)count.textContent=filtered.length+' perfume(s) encontrado(s)';bind(box)};
  return
}
 if(adminView==='products'){
  const catalog=(()=>{try{return Array.isArray(CATALOG)?CATALOG:[]}catch{return[]}})(),inventoryMap=Object.fromEntries((d.inventory||[]).map(x=>[String(x.product_id),x])),salesMap=Object.fromEntries((d.productSales||[]).map(x=>[String(x.product_id),Number(x.units||0)])),settingsMap=Object.fromEntries((d.productSettings||[]).map(x=>[String(x.product_id),x])),disabledSet=new Set((d.disabledProducts||[]).map(x=>String(x.product_id)));
  const rows=catalog.map(q=>{const setting=settingsMap[String(q.id)]||{},inv=inventoryMap[String(q.id)]||{},stock=Number(inv.stock||0),stockUpdatedAt=String(inv.updated_at||''),price=Number(setting.price_override??q.basePrice??q.regularPrice??q.price??0),cost=setting.unit_cost===null||typeof setting.unit_cost==='undefined'?null:Number(setting.unit_cost),cents=Math.round(price*100),pix=Math.floor((cents*95+50)/100)/100,margin=cost===null||!price?null:((price-cost)/price*100),active=!disabledSet.has(String(q.id)),costEstimated=Number(setting.cost_estimated||0)===1;return {...q,price,cost,costEstimated,stock,stockUpdatedAt,pix,margin,active,sold:Number(salesMap[String(q.id)]||0)}}).sort((a,b)=>a.stock-b.stock||String(a.name||'').localeCompare(String(b.name||'')));
  const reorderThreshold=Number(d.stockIntelligence?.reorderThreshold||10),criticalThreshold=Number(d.stockIntelligence?.criticalThreshold||2),activeRows=rows.filter(x=>x.active),critical=activeRows.filter(x=>x.stock>0&&x.stock<=criticalThreshold).length,reorder=activeRows.filter(x=>x.stock>criticalThreshold&&x.stock<=reorderThreshold).length,out=activeRows.filter(x=>x.stock<=0).length,available=activeRows.filter(x=>x.stock>0).length,withCost=activeRows.filter(x=>x.cost!==null).length;
  const render=arr=>{
   if(!arr.length)return '<div class="vaEmpty">Nenhum produto encontrado.</div>';
   return '<div style="overflow:auto"><table class="vaTable"><thead><tr><th>PRODUTO</th><th>PREÇO</th><th>CUSTO</th><th>MARGEM BASE</th><th>ESTOQUE</th><th>VENDIDOS</th><th>STATUS</th><th>AÇÃO</th></tr></thead><tbody>'+arr.map(x=>{
    const st=!x.active?'<span class="vaChip bad">REMOVIDO</span>':x.stock<=0?'<span class="vaChip bad">ESGOTADO</span>':x.stock<=criticalThreshold?'<span class="vaChip warn">CRÍTICO</span>':x.stock<=reorderThreshold?'<span class="vaChip warn">REPOR</span>':'<span class="vaChip ok">DISPONÍVEL</span>';
    const actions=x.active?'<button class="vaDeleteOne vaProductEdit" data-id="'+esc(x.id)+'">PREÇO / ESTOQUE</button> <button class="vaDeleteOne vaProductFull" data-id="'+esc(x.id)+'" style="margin-top:5px">EDITAR COMPLETO</button> <button class="vaDeleteOne vaProductDuplicate" data-id="'+esc(x.id)+'" style="margin-top:5px">DUPLICAR</button> <button class="vaDeleteOne vaProductRemove" data-id="'+esc(x.id)+'" style="margin-top:5px;background:#8b403a;color:#fff;border-color:#8b403a">EXCLUIR PRODUTO</button>':'<button class="vaDeleteOne vaProductRestore" data-id="'+esc(x.id)+'">RESTAURAR</button> <button class="vaDeleteOne vaProductFull" data-id="'+esc(x.id)+'" style="margin-top:5px">EDITAR COMPLETO</button> <button class="vaDeleteOne vaProductDuplicate" data-id="'+esc(x.id)+'" style="margin-top:5px">DUPLICAR</button>';
    return '<tr><td><b>'+esc(x.name||x.id)+'</b><br><small>'+esc(x.brand||'—')+' · '+esc(x.type||'Perfume')+'</small></td><td><b>'+money(x.price)+'</b><br><small>PIX '+money(x.pix)+'</small></td><td>'+(x.cost===null?'—':'<b>'+money(x.cost)+'</b>'+(x.costEstimated?'<br><small style="color:#a66421">ESTIMADO PY · CONFERIR</small>':''))+'</td><td>'+(x.margin===null?'—':x.margin.toLocaleString('pt-BR',{maximumFractionDigits:2})+'%')+'</td><td><b>'+x.stock+' un.</b></td><td>'+x.sold+' un.</td><td>'+st+'</td><td>'+actions+'</td></tr>';
   }).join('')+'</tbody></table></div>';
  };
  const options=activeRows.slice().sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'pt-BR')).map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+' · '+money(x.price)+'</option>').join('');
  body.innerHTML='<div class="vaPanel" style="margin-bottom:12px"><h3>Produtos & estoque</h3><p style="font-size:9px;color:#777;line-height:1.6;margin:0">Preço, estoque e custo ficam salvos no banco D1. Você também pode excluir um perfume da loja por aqui. A exclusão retira o item da vitrine, busca, carrinho, checkout, PIX, cartão, Google Merchant, sitemap e página pública, mas preserva pedidos e histórico financeiro antigos para não quebrar vendas já realizadas.</p></div><div class="vaMetrics"><div class="vaMetric"><span>ATIVOS</span><b>'+activeRows.length+'</b><small>Na loja</small></div><div class="vaMetric"><span>REMOVIDOS</span><b>'+(rows.length-activeRows.length)+'</b><small>Fora da loja</small></div><div class="vaMetric"><span>DISPONÍVEIS</span><b>'+available+'</b><small>Com estoque</small></div><div class="vaMetric"><span>REPOR</span><b>'+reorder+'</b><small>3–'+reorderThreshold+' unidades</small></div><div class="vaMetric"><span>CRÍTICO</span><b>'+critical+'</b><small>1–'+criticalThreshold+' unidades</small></div><div class="vaMetric"><span>ESGOTADOS</span><b>'+out+'</b><small>Sem estoque</small></div><div class="vaMetric"><span>CUSTO INFORMADO/ESTIMADO</span><b>'+withCost+'/'+rows.length+'</b><small>Conferir estimativas</small></div></div><div class="vaPanel" style="margin-bottom:12px;border:1px solid #cdbca8"><h3>Editar produto</h3><div class="vaGrid"><div><div class="vaField"><label>PRODUTO</label><select id="vaEditProduct" style="width:100%;padding:12px;border:1px solid #d8d1ca;background:#fff">'+options+'</select></div><div class="vaField"><label>PREÇO DE VENDA</label><input id="vaEditPrice" inputmode="decimal"></div><div class="vaField"><label>ESTOQUE</label><input id="vaEditStock" inputmode="numeric"></div><div class="vaField"><label>CUSTO UNITÁRIO TOTAL</label><input id="vaEditCost" inputmode="decimal" placeholder="Ex.: 185,50"><small style="display:block;margin-top:4px;color:#8a8178;font-size:8px">Estimado PY indica cotação, não custo real. Substitua pelo valor efetivo de compra, atravessador e frete.</small></div><button class="ccBtn" id="vaEditSave">SALVAR ALTERAÇÕES</button><div id="vaEditMsg" style="font-size:9px;color:#777;margin-top:8px"></div></div><div><div style="padding:16px;border:1px solid #e2d8ce;background:#fbfaf8"><div class="eyebrow">PRÉVIA</div><div id="vaEditPreview" style="margin-top:9px;font-size:11px;line-height:1.8"></div></div><div style="padding:13px;margin-top:10px;border-left:3px solid #171513;background:#f5f1eb;font-size:9px;line-height:1.65;color:#6c625a"><b>SEGURANÇA</b><br>O preço usado no PIX, cartão, frete e pedidos vem do servidor. O estoque é conferido novamente na hora do pagamento. Alterações ficam registradas no histórico administrativo.</div></div></div></div><div class="vaPanel"><h3>Localizar produtos</h3><p style="font-size:9px;color:#777;line-height:1.6;margin:-4px 0 10px">Digite parte do nome. Ex.: <b>Asad</b> mostra todos os perfumes da linha Asad.</p><input class="vaSearch" id="vaProductSearch" placeholder="Buscar por nome, linha, marca ou código..."><div id="vaProductSearchCount" style="font-size:9px;color:#777;margin:-4px 0 10px">Todos os produtos</div><div id="vaProductRows">'+render(rows)+'</div></div>';

  // Reajuste cambial em lote: sem gravação até a confirmação administrativa.
  const fxPanel=document.createElement('section');
  fxPanel.className='vaPanel';fxPanel.style.marginBottom='12px';fxPanel.style.border='1px solid #cdbca8';
  fxPanel.innerHTML='<h3>Atualizar dólar de todos os perfumes</h3>'+
   '<p style="font-size:10px;color:#6c625a;line-height:1.6">O cálculo parte do preço de venda atual, corrige proporcionalmente pela cotação e arredonda <b>sempre para cima</b> até terminar em <b>9,90</b>. Ex.: R$ 211,22 → R$ 219,90. Ofertas também são atualizadas. O Pix continua com 5% de desconto. Custos reais, estoque e pedidos antigos não mudam.</p>'+
   '<div class="vaGrid"><div><div class="vaField"><label>NOVA COTAÇÃO (R$ POR US$ 1)</label><input id="vaFxRate" type="text" inputmode="decimal" value="5,60" placeholder="5,60"></div><button class="ccBtn" id="vaFxPreviewBtn" type="button">SIMULAR NOVOS PREÇOS</button></div><div><div class="vaField"><label>COTAÇÃO APLICADA</label><b id="vaFxCurrent">Consultando...</b></div><div id="vaFxMessage" style="font-size:10px;color:#746a61;line-height:1.6">Nenhuma alteração será feita antes da confirmação.</div></div></div>'+
   '<div id="vaFxResults" style="margin-top:12px"></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="ccBtn" type="button" id="vaFxApply" style="display:none">CONFIRMAR E ATUALIZAR TODOS</button><button type="button" id="vaFxUndo" class="vaDeleteOne" style="display:none">DESFAZER ÚLTIMA ATUALIZAÇÃO</button></div>';
  body.insertBefore(fxPanel,body.children[0]||null);
  const fxEl=id=>fxPanel.querySelector('#'+id),fxMoney=money,fxRate=fxEl('vaFxRate');
  let fxPreview=null,fxBusy=false;
  const fxMessage=(text,bad=false)=>{fxEl('vaFxMessage').textContent=text;fxEl('vaFxMessage').style.color=bad?'#8b403a':'#746a61'};
  const fxRows=(a)=>'<div style="overflow:auto;max-height:400px"><table class="vaTable"><thead><tr><th>PERFUME</th><th>ATUAL</th><th>SUGERIDO</th><th>OFERTA ATUAL</th><th>NOVA OFERTA</th></tr></thead><tbody>'+
   a.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+fxMoney(x.before)+'</td><td><b>'+fxMoney(x.after)+'</b></td><td>'+(x.promoBefore===null?'—':fxMoney(x.promoBefore))+'</td><td>'+(x.promoAfter===null?'—':fxMoney(x.promoAfter))+'</td></tr>').join('')+'</tbody></table></div>';
  const fxRequest=async(path,payload={})=>{
   const r=await fetch(path,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
   const j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw Error(j.error||'Não foi possível concluir.');return j
  };
  const fxControls=busy=>{fxBusy=busy;fxEl('vaFxPreviewBtn').disabled=busy;fxEl('vaFxApply').disabled=busy;fxEl('vaFxUndo').disabled=busy};
  const fxSimulate=async()=>{
   if(fxBusy)return;fxControls(true);fxPreview=null;fxEl('vaFxApply').style.display='none';fxMessage('Conferindo valores e promoções...');
   try{
    const r=await fxRequest('/api/admin/fx/preview',{rate:fxRate.value});
    fxPreview=r;fxEl('vaFxCurrent').textContent=fxMoney(r.previousRate);
    fxEl('vaFxResults').innerHTML='<p style="font-size:10px">Cotação simulada: <b>'+fxMoney(r.rate)+'</b> · '+r.changed+' preços alterados de '+r.total+' perfumes. Confira os valores:</p>'+fxRows(r.items);
    fxEl('vaFxApply').style.display=r.changed?'':'none';
    fxEl('vaFxUndo').style.display=r.canUndo?'':'none';
    fxMessage(r.items.some(x=>x.rebased)?'Alguns preços foram editados individualmente e serão tratados como nova referência. Confira a lista antes de aplicar.':'Simulação pronta. Nada foi alterado na loja.');
   }catch(e){fxMessage(adminErrorMessage(e),true);fxEl('vaFxResults').innerHTML=''}
   finally{fxControls(false)}
  };
  fxEl('vaFxPreviewBtn').onclick=fxSimulate;
  fxRate.oninput=()=>{fxPreview=null;fxEl('vaFxApply').style.display='none';fxMessage('Cotação alterada: faça nova simulação antes de confirmar.')};
  fxEl('vaFxApply').onclick=async()=>{
   if(!fxPreview||fxBusy)return;
   if(!window.confirm('Confirmar atualização de '+fxPreview.changed+' preços na loja? Cotação '+fxMoney(fxPreview.previousRate)+' → '+fxMoney(fxPreview.rate)+'.'))return;
   fxControls(true);fxMessage('Aplicando alterações...');
   try{
    const j=await fxRequest('/api/admin/fx/apply',{rate:fxPreview.rate,token:fxPreview.token});
    fxPreview=null;if(typeof window.refreshProductPromotions==='function')await window.refreshProductPromotions({redraw:true});
    await loadDashboard();adminView='products';renderAdminBody();
    window.valenzaNotice?.(j.message||'Preços atualizados.');
   }catch(e){fxMessage(adminErrorMessage(e),true)}
   finally{fxControls(false)}
  };
  fxEl('vaFxUndo').onclick=async()=>{
   if(fxBusy||!window.confirm('Desfazer a última atualização cambial e restaurar os preços anteriores?'))return;
   fxControls(true);
   try{
    const j=await fxRequest('/api/admin/fx/undo');
    if(typeof window.refreshProductPromotions==='function')await window.refreshProductPromotions({redraw:true});
    await loadDashboard();adminView='products';renderAdminBody();
    window.valenzaNotice?.(j.message||'Preços restaurados.');
   }catch(e){fxMessage(adminErrorMessage(e),true)}
   finally{fxControls(false)}
  };
  // Consulta sem mudanças no banco de preços.
  fxSimulate();

  const newProductBtn=document.createElement('button');newProductBtn.className='ccBtn';newProductBtn.id='vaNewProduct';newProductBtn.textContent='NOVO PRODUTO';newProductBtn.style.marginTop='12px';newProductBtn.onclick=()=>openFullProductEditor('',{isNew:true}).catch(e=>window.valenzaNotice?.(adminErrorMessage(e)));body.querySelectorAll('.vaPanel')[1]?.appendChild(newProductBtn);
  const parseMoney=v=>{let s=String(v||'').trim().replace(/\s/g,'').replace(/^R\$/i,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');const n=Number(s);return Number.isFinite(n)?n:NaN},sel=document.getElementById('vaEditProduct'),priceEl=document.getElementById('vaEditPrice'),stockEl=document.getElementById('vaEditStock'),costEl=document.getElementById('vaEditCost'),preview=document.getElementById('vaEditPreview'),msg=document.getElementById('vaEditMsg');
  const current=()=>rows.find(x=>String(x.id)===String(sel?.value||''));
  const drawPreview=()=>{const x=current(),price=parseMoney(priceEl?.value),cost=String(costEl?.value||'').trim()===''?null:parseMoney(costEl.value),stock=Number(stockEl?.value);if(!x)return;const pix=Number.isFinite(price)?Math.floor((Math.round(price*100)*95+50)/100)/100:0,margin=Number.isFinite(price)&&price>0&&cost!==null&&Number.isFinite(cost)?((price-cost)/price*100):null;preview.innerHTML='<b>'+esc(x.name)+'</b><br>Venda: <b>'+(Number.isFinite(price)?money(price):'—')+'</b><br>PIX 5%: <b>'+(Number.isFinite(price)?money(pix):'—')+'</b><br>Estoque: <b>'+(Number.isInteger(stock)?stock:'—')+' un.</b><br>Custo: <b>'+(cost===null?'não informado':(Number.isFinite(cost)?money(cost):'inválido'))+'</b><br>Margem base: <b>'+(margin===null?'—':margin.toLocaleString('pt-BR',{maximumFractionDigits:2})+'%')+'</b>'};
  const fill=(id,scroll=true)=>{const x=rows.find(q=>String(q.id)===String(id));if(!x)return;sel.value=String(x.id);priceEl.value=Number(x.price).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});stockEl.value=String(x.stock);costEl.value=x.cost===null?'':Number(x.cost).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});if(msg)msg.textContent='';drawPreview();if(scroll)document.getElementById('vaEditProduct')?.scrollIntoView({behavior:'smooth',block:'center'})};
  if(activeRows.length)fill(activeRows[0].id,false);sel.onchange=()=>fill(sel.value,false);[priceEl,stockEl,costEl].forEach(el=>el&&el.addEventListener('input',drawPreview));
  document.getElementById('vaEditSave').onclick=async()=>{const x=current(),btn=document.getElementById('vaEditSave');if(!x)return;const price=parseMoney(priceEl.value),stock=Number(String(stockEl.value).trim()),unitCost=String(costEl.value||'').trim()===''?null:parseMoney(costEl.value);btn.disabled=true;if(msg)msg.textContent='Validando e salvando...';try{const r=await fetch('/api/admin/products/update',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({productId:x.id,price,stock,unitCost,expectedStockUpdatedAt:x.stockUpdatedAt})}),j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw Error(j.error||'Não foi possível salvar.');if(typeof window.refreshProductPromotions==='function')await window.refreshProductPromotions({redraw:true});await loadDashboard();adminView='products';renderAdminBody()}catch(e){btn.disabled=false;if(msg)msg.textContent=adminErrorMessage(e,'Não foi possível atualizar o produto agora.')}};
  const openAvailabilityConfirm=(id,active)=>{
   const x=rows.find(q=>String(q.id)===String(id));if(!x)return;
   document.getElementById('vaProductConfirmOverlay')?.remove();
   const ov=document.createElement('div');ov.id='vaProductConfirmOverlay';ov.className='vaConfirmOverlay';
   ov.innerHTML='<div class="vaConfirmCard"><div class="eyebrow">'+(active?'RESTAURAR PRODUTO':'EXCLUIR PRODUTO')+'</div><h3>'+(active?'Restaurar ':'Excluir ')+esc(x.name)+'?</h3><p>'+(active?'O perfume voltará para a loja com o estoque que estiver cadastrado. Confira preço e estoque antes de vender.':'Tem certeza? O perfume sairá imediatamente da vitrine, busca, carrinho, checkout, PIX, cartão e Google. Pedidos e histórico antigos serão preservados para segurança.')+'</p><div class="vaConfirmActions"><button id="vaProductConfirmNo">NÃO</button><button class="'+(active?'':'danger')+'" id="vaProductConfirmYes">'+(active?'SIM, RESTAURAR':'SIM, EXCLUIR')+'</button></div><div id="vaProductConfirmMsg" style="font-size:9px;color:#8b403a;margin-top:9px"></div></div>';
   document.body.appendChild(ov);
   document.getElementById('vaProductConfirmNo').onclick=()=>ov.remove();
   document.getElementById('vaProductConfirmYes').onclick=async()=>{
    const btn=document.getElementById('vaProductConfirmYes'),msg=document.getElementById('vaProductConfirmMsg');btn.disabled=true;btn.textContent=active?'RESTAURANDO...':'EXCLUINDO...';
    try{
     const r=await fetch('/api/admin/products/availability',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({productId:id,active})}),j=await r.json().catch(()=>({}));
     if(!r.ok||!j.ok)throw Error(j.error||'Não foi possível atualizar o produto.');
     ov.remove();if(typeof window.refreshProductPromotions==='function')await window.refreshProductPromotions({redraw:true});await loadDashboard();adminView='products';renderAdminBody();if(typeof window.valenzaNotice==='function')window.valenzaNotice(j.message||'Produto atualizado.');
    }catch(e){btn.disabled=false;btn.textContent=active?'SIM, RESTAURAR':'SIM, EXCLUIR';msg.textContent=adminErrorMessage(e,'Não foi possível atualizar o produto agora.')}
   };
  };
  const bindProductButtons=box=>{
   box.querySelectorAll('.vaProductEdit').forEach(b=>b.onclick=()=>fill(b.dataset.id));
   box.querySelectorAll('.vaProductFull').forEach(b=>b.onclick=()=>openFullProductEditor(b.dataset.id).catch(e=>window.valenzaNotice?.(adminErrorMessage(e))));
   box.querySelectorAll('.vaProductDuplicate').forEach(b=>b.onclick=()=>openFullProductEditor(b.dataset.id,{isNew:true,duplicate:true}).catch(e=>window.valenzaNotice?.(adminErrorMessage(e))));
   box.querySelectorAll('.vaProductRemove').forEach(b=>b.onclick=()=>openAvailabilityConfirm(b.dataset.id,false));
   box.querySelectorAll('.vaProductRestore').forEach(b=>b.onclick=()=>openAvailabilityConfirm(b.dataset.id,true));
  };
  bindProductButtons(document);
  const inp=document.getElementById('vaProductSearch'),box=document.getElementById('vaProductRows'),count=document.getElementById('vaProductSearchCount');if(count)count.textContent=rows.length+' produto(s)';if(inp&&box)inp.oninput=()=>{const q=inp.value.trim().toLowerCase(),filtered=!q?rows:rows.filter(x=>[x.name,x.brand,x.type,x.id].some(v=>String(v||'').toLowerCase().includes(q)));box.innerHTML=render(filtered);if(count)count.textContent=filtered.length+' produto(s) encontrado(s)';bindProductButtons(box)};
  return
 }

 if(adminView==='promotions'){
  const rows=d.promotions||[],productOffers=d.productPromotions||[],catalog=(()=>{try{return Array.isArray(CATALOG)?CATALOG.filter(x=>x.active!==false):[]}catch{return[]}})(),active=rows.filter(x=>Number(x.active)).length,nowMs=Date.now();
  const pad2=n=>String(n).padStart(2,'0');
  const formatAdminDate=v=>{if(!v)return'';const z=new Date(v);if(isNaN(z))return'';return pad2(z.getDate())+'/'+pad2(z.getMonth()+1)+'/'+z.getFullYear()+' às '+pad2(z.getHours())+':'+pad2(z.getMinutes())};
  const maskAdminDate=v=>{
   const d=String(v||'').replace(/\D/g,'').slice(0,12);if(!d)return'';
   let out=d.slice(0,2);
   if(d.length>2)out+='/'+d.slice(2,4);
   if(d.length>4)out+='/'+d.slice(4,8);
   if(d.length>8)out+=' às '+d.slice(8,10);
   if(d.length>10)out+=':'+d.slice(10,12);
   return out
  };
  const parseAdminDate=v=>{
   const raw=String(v||'').trim();if(!raw)return{ok:true,iso:null};
   let day,month,year,hour,minute,m=raw.match(/^(\d{4})-(\d{2})-(\d{2})[T\s](\d{1,2}):(\d{2})$/);
   if(m){year=Number(m[1]);month=Number(m[2]);day=Number(m[3]);hour=Number(m[4]);minute=Number(m[5])}
   else{const d=raw.replace(/\D/g,'');if(d.length!==12)return{ok:false,iso:null};day=Number(d.slice(0,2));month=Number(d.slice(2,4));year=Number(d.slice(4,8));hour=Number(d.slice(8,10));minute=Number(d.slice(10,12))}
   if(year<2000||year>2100||month<1||month>12||day<1||day>31||hour<0||hour>23||minute<0||minute>59)return{ok:false,iso:null};
   const z=new Date(year,month-1,day,hour,minute,0,0);
   if(z.getFullYear()!==year||z.getMonth()!==month-1||z.getDate()!==day||z.getHours()!==hour||z.getMinutes()!==minute)return{ok:false,iso:null};
   return{ok:true,iso:z.toISOString()}
  };
  const adminDateCaret=(masked,digitCount)=>{
   if(digitCount<=0)return 0;let seen=0;
   for(let i=0;i<masked.length;i++){if(/\d/.test(masked[i])){seen++;if(seen===digitCount)return i+1}}
   return masked.length
  };
  const bindAdminDateInput=el=>{
   if(!el||el.dataset.friendlyDate==='1')return;el.dataset.friendlyDate='1';
   el.addEventListener('input',()=>{
    const raw=el.value,pos=el.selectionStart==null?raw.length:el.selectionStart,digitsBefore=(raw.slice(0,pos).match(/\d/g)||[]).length,next=maskAdminDate(raw);
    if(raw!==next){el.value=next;const caret=adminDateCaret(next,digitsBefore);try{el.setSelectionRange(caret,caret)}catch{}}
   });
   el.addEventListener('keydown',e=>{
    if((e.key!=='Delete'&&e.key!=='Backspace')||!el.value)return;
    const start=el.selectionStart==null?0:el.selectionStart,end=el.selectionEnd==null?start:el.selectionEnd;
    if(start!==end)return;
    const value=el.value,digits=value.replace(/\D/g,''),digitsBefore=(value.slice(0,start).match(/\d/g)||[]).length;
    let removeIndex=-1,targetDigits=digitsBefore;
    if(e.key==='Backspace'&&start>0&&!/\d/.test(value[start-1])){removeIndex=digitsBefore-1;targetDigits=Math.max(0,digitsBefore-1)}
    else if(e.key==='Delete'&&start<value.length&&!/\d/.test(value[start])){removeIndex=digitsBefore;targetDigits=digitsBefore}
    else return;
    if(removeIndex<0||removeIndex>=digits.length)return;
    e.preventDefault();
    const nextDigits=digits.slice(0,removeIndex)+digits.slice(removeIndex+1),next=maskAdminDate(nextDigits);
    el.value=next;const caret=adminDateCaret(next,targetDigits);try{el.setSelectionRange(caret,caret)}catch{}
    el.dispatchEvent(new Event('input',{bubbles:true}));
   });
   el.addEventListener('blur',()=>{const p=parseAdminDate(el.value);if(p.ok&&p.iso)el.value=formatAdminDate(p.iso)});
  };
  const normalPrice=p=>Number(p?.basePrice||p?.regularPrice||p?.price||0);
  const pixOf=n=>{const cents=Math.round(Number(n||0)*100);return Math.floor((cents*95+50)/100)/100};
  const offerByProduct=Object.fromEntries(productOffers.map(x=>[String(x.product_id),x]));
  const offerState=o=>{if(!o)return{label:'SEM OFERTA',cls:''};if(!Number(o.active))return{label:'INATIVA',cls:''};const s=o.starts_at?Date.parse(o.starts_at):-Infinity,e=o.ends_at?Date.parse(o.ends_at):Infinity;if(Number.isFinite(s)&&s>nowMs)return{label:'AGENDADA',cls:'warn'};if(Number.isFinite(e)&&e<nowMs)return{label:'ENCERRADA',cls:'bad'};return{label:'ATIVA',cls:'ok'}};
  const activeOffers=productOffers.filter(x=>offerState(x).label==='ATIVA').length;
  const productRows=catalog.slice().sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'pt-BR'));
  const renderOfferProducts=arr=>arr.length?'<div style="overflow:auto"><table class="vaTable"><thead><tr><th>PRODUTO</th><th>PREÇO NORMAL</th><th>OFERTA</th><th>PIX NA OFERTA</th><th>STATUS</th><th>AÇÃO</th></tr></thead><tbody>'+arr.map(p=>{const o=offerByProduct[String(p.id)],st=offerState(o),promo=Number(o?.promo_price||0),showLiveValues=promo>0&&(st.label==='ATIVA'||st.label==='AGENDADA');return '<tr><td><b>'+esc(p.name||p.id)+'</b><br><small>'+esc(p.brand||'')+' · '+esc(p.type||'')+'</small></td><td><b>'+money(normalPrice(p))+'</b></td><td>'+(showLiveValues?'<b>'+money(promo)+'</b>':'—')+'</td><td>'+(showLiveValues?'<b>'+money(pixOf(promo))+'</b>':'—')+'</td><td><span class="vaChip '+st.cls+'">'+st.label+'</span></td><td><button class="vaDeleteOne vaOfferConfigure" data-product="'+esc(p.id)+'">CONFIGURAR</button>'+(o?'<button class="vaDeleteOne vaOfferToggle" style="margin-left:5px" data-id="'+esc(o.id)+'" data-active="'+(Number(o.active)?'0':'1')+'">'+(Number(o.active)?'DESATIVAR':'ATIVAR')+'</button>':'')+'</td></tr>'}).join('')+'</tbody></table></div>':'<div class="vaEmpty">Nenhum produto encontrado.</div>';
  const productOptions=productRows.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+' · '+esc(p.brand)+' · '+money(normalPrice(p))+'</option>').join('');
  body.innerHTML='<div class="vaMetrics"><div class="vaMetric"><span>PIX</span><b>5%</b><small>Sobre o preço vigente</small></div><div class="vaMetric"><span>COLATINA</span><b>GRÁTIS</b><small>Frete local atual</small></div><div class="vaMetric"><span>CAMPANHAS</span><b>'+active+'/'+rows.length+'</b><small>Ativas / cadastradas</small></div><div class="vaMetric"><span>OFERTAS</span><b>'+activeOffers+'/'+productOffers.length+'</b><small>Em vigor / configuradas</small></div></div>'+
  '<div class="vaGrid"><div class="vaPanel"><h3>Nova campanha</h3><p style="font-size:9px;color:#777;line-height:1.6">Esta área cria apenas um comunicado visual no site. Não altera preço, desconto, frete, PIX ou Mercado Pago. Se duas campanhas habilitadas coincidirem no mesmo período, a atualização mais recente é exibida.</p><div class="vaField"><label>TÍTULO</label><input id="vaPromoTitle" maxlength="70" placeholder="Ex.: Semana VALENZA"></div><div class="vaField"><label>MENSAGEM</label><textarea id="vaPromoMessage" maxlength="220" rows="4" style="width:100%;padding:12px;border:1px solid #d8d1ca;resize:vertical" placeholder="Mensagem curta da campanha"></textarea></div><div class="vaField"><label>INÍCIO</label><input id="vaPromoStart" type="text" inputmode="numeric" maxlength="19" autocomplete="off" spellcheck="false" placeholder="DD/MM/AAAA às HH:MM"><small style="display:block;margin-top:4px;color:#8a8178;font-size:8px">Digite só os números: as barras, “às” e os dois-pontos entram sozinhos. Backspace/Delete limpa o campo inteiro.</small></div><div class="vaField"><label>FIM</label><input id="vaPromoEnd" type="text" inputmode="numeric" maxlength="19" autocomplete="off" spellcheck="false" placeholder="DD/MM/AAAA às HH:MM"></div><label style="display:flex;gap:8px;align-items:center;font-size:9px;margin:12px 0"><input id="vaPromoActive" type="checkbox"> ATIVAR AO SALVAR</label><button class="ccBtn" id="vaPromoSave">SALVAR CAMPANHA</button><button class="ccBtn" id="vaPromoCancel" style="display:none;margin-left:6px;background:#fff;color:#171513;border:1px solid #d8d1ca">CANCELAR EDIÇÃO</button><div id="vaPromoMsg" style="font-size:9px;color:#777;margin-top:8px"></div></div>'+
  '<div class="vaPanel"><h3>Campanhas</h3><div class="vaList">'+(rows.length?rows.map(x=>'<div class="vaRow" style="align-items:flex-start"><div><b>'+esc(x.title)+'</b><br><small>'+esc(x.message)+'</small><br><small>'+dt(x.starts_at)+' → '+dt(x.ends_at)+'</small></div><div style="display:grid;gap:6px;text-align:right">'+(Number(x.active)?'<span class="vaChip ok">ATIVA</span>':'<span class="vaChip">INATIVA</span>')+'<button class="vaDeleteOne vaPromoEdit" data-id="'+esc(x.id)+'">EDITAR</button><button class="vaDeleteOne vaPromoToggle" data-id="'+esc(x.id)+'" data-active="'+(Number(x.active)?'0':'1')+'">'+(Number(x.active)?'DESATIVAR':'ATIVAR')+'</button></div></div>').join(''):'<div class="vaEmpty">Nenhuma campanha cadastrada.</div>')+'</div></div></div>'+
  '<div class="vaPanel" style="margin-top:12px;margin-bottom:12px;border:1px solid #cdbca8"><div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap"><div><h3 style="margin-bottom:5px">Promoção real de produto</h3><p style="font-size:9px;color:#777;line-height:1.6;margin:0;max-width:680px">Aqui o preço muda de verdade. A oferta é aplicada pelo servidor ao catálogo, carrinho, frete, PIX, cartão e pedido. O PIX continua com 5% sobre o preço promocional e o cartão mantém o parcelamento atual da loja. Ao terminar o período, o preço normal volta automaticamente.</p></div><span class="vaChip ok">PREÇO PROTEGIDO NO SERVIDOR</span></div><div class="vaGrid" style="margin-top:14px"><div><div class="vaField"><label>PRODUTO</label><select id="vaOfferProduct" style="width:100%;padding:12px;border:1px solid #d8d1ca;background:#fff">'+productOptions+'</select></div><div class="vaField"><label>PREÇO NORMAL</label><input id="vaOfferRegular" disabled></div><div class="vaField"><label>PREÇO PROMOCIONAL</label><input id="vaOfferPrice" inputmode="decimal" placeholder="Ex.: 299,90"></div><div class="vaField"><label>INÍCIO</label><input id="vaOfferStart" type="text" inputmode="numeric" maxlength="19" autocomplete="off" spellcheck="false" placeholder="DD/MM/AAAA às HH:MM"><small style="display:block;margin-top:4px;color:#8a8178;font-size:8px">Digite só os números: as barras, “às” e os dois-pontos entram sozinhos. Backspace/Delete limpa o campo inteiro.</small></div><div class="vaField"><label>FIM</label><input id="vaOfferEnd" type="text" inputmode="numeric" maxlength="19" autocomplete="off" spellcheck="false" placeholder="DD/MM/AAAA às HH:MM"></div><label style="display:flex;gap:8px;align-items:center;font-size:9px;margin:12px 0"><input id="vaOfferActive" type="checkbox"> ATIVAR ESTA OFERTA</label><button class="ccBtn" id="vaOfferSave">SALVAR OFERTA</button><button class="ccBtn" id="vaOfferClear" style="margin-left:6px;background:#fff;color:#171513;border:1px solid #d8d1ca">LIMPAR</button><div id="vaOfferMsg" style="font-size:9px;color:#777;margin-top:8px"></div></div><div><div style="padding:16px;border:1px solid #e2d8ce;background:#fbfaf8"><div class="eyebrow">PRÉVIA DOS VALORES</div><div id="vaOfferPreview" style="margin-top:9px;font-size:11px;line-height:1.8;color:#5f5750">Selecione um perfume e informe o preço promocional.</div></div><div style="padding:13px;margin-top:10px;border-left:3px solid #171513;background:#f5f1eb;font-size:9px;line-height:1.65;color:#6c625a"><b>TRAVAS DE SEGURANÇA</b><br>O preço promocional precisa ser menor que o preço normal. Existe apenas uma regra de oferta por produto, evitando promoções conflitantes. Se o preço mudar enquanto um cliente estiver no checkout, o pagamento é bloqueado até os valores serem atualizados.</div></div></div></div>'+
  '<div class="vaPanel"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap"><div><h3 style="margin-bottom:4px">Todos os perfumes</h3><p style="font-size:9px;color:#777;margin:0">Escolha qualquer produto para criar, editar, programar ou desativar sua oferta.</p></div><input class="vaSearch" id="vaOfferSearch" style="max-width:320px;margin:0" placeholder="Buscar perfume ou marca..."></div><div id="vaOfferProducts" style="margin-top:12px">'+renderOfferProducts(productRows)+'</div></div>';

  const msg=document.getElementById('vaPromoMsg'),cancel=document.getElementById('vaPromoCancel');
  const clear=()=>{adminPromoEditId='';['vaPromoTitle','vaPromoMessage','vaPromoStart','vaPromoEnd'].forEach(id=>{const e=document.getElementById(id);if(e)e.value=''});const a=document.getElementById('vaPromoActive');if(a)a.checked=false;if(cancel)cancel.style.display='none'};
  document.getElementById('vaPromoSave').onclick=async()=>{const btn=document.getElementById('vaPromoSave');btn.disabled=true;if(msg)msg.textContent='Salvando...';try{const start=parseAdminDate(document.getElementById('vaPromoStart').value),end=parseAdminDate(document.getElementById('vaPromoEnd').value);if(!start.ok)throw Error('Data inicial inválida. Use por exemplo: 01/10/2026 às 09:00.');if(!end.ok)throw Error('Data final inválida. Use por exemplo: 01/10/2026 às 09:20.');const payload={id:adminPromoEditId||undefined,title:document.getElementById('vaPromoTitle').value,message:document.getElementById('vaPromoMessage').value,startsAt:start.iso,endsAt:end.iso,active:document.getElementById('vaPromoActive').checked};const r=await fetch('/api/admin/promotions/save',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify(payload)}),j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw Error(j.error||'Não foi possível salvar.');adminPromoEditId='';await loadDashboard();adminView='promotions';renderAdminBody()}catch(e){btn.disabled=false;if(msg)msg.textContent=adminErrorMessage(e,'Não foi possível salvar a campanha agora. Tente novamente.')}};
  document.querySelectorAll('.vaPromoEdit').forEach(b=>b.onclick=()=>{const x=rows.find(r=>String(r.id)===b.dataset.id);if(!x)return;adminPromoEditId=String(x.id);document.getElementById('vaPromoTitle').value=x.title||'';document.getElementById('vaPromoMessage').value=x.message||'';document.getElementById('vaPromoStart').value=formatAdminDate(x.starts_at);document.getElementById('vaPromoEnd').value=formatAdminDate(x.ends_at);document.getElementById('vaPromoActive').checked=!!Number(x.active);if(cancel)cancel.style.display='inline-block';document.getElementById('vaPromoTitle').scrollIntoView({behavior:'smooth',block:'center'})});
  document.querySelectorAll('.vaPromoToggle').forEach(b=>b.onclick=async()=>{b.disabled=true;try{const r=await fetch('/api/admin/promotions/toggle',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({id:b.dataset.id,active:b.dataset.active==='1'})}),j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw Error(j.error||'Não foi possível atualizar.');await loadDashboard();adminView='promotions';renderAdminBody()}catch(e){b.disabled=false;alert(adminErrorMessage(e,'Não foi possível atualizar a campanha agora. Tente novamente.'))}});
  if(cancel)cancel.onclick=clear;
  ['vaPromoStart','vaPromoEnd'].forEach(id=>bindAdminDateInput(document.getElementById(id)));

  const offerSelect=document.getElementById('vaOfferProduct'),offerPrice=document.getElementById('vaOfferPrice'),offerRegular=document.getElementById('vaOfferRegular'),offerStart=document.getElementById('vaOfferStart'),offerEnd=document.getElementById('vaOfferEnd'),offerActive=document.getElementById('vaOfferActive'),offerPreview=document.getElementById('vaOfferPreview'),offerMsg=document.getElementById('vaOfferMsg');
  const parsePrice=v=>{let s=String(v||'').trim().replace(/\s/g,'').replace(/^R\$/i,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');const n=Number(s);return Number.isFinite(n)?n:0};
  const selectedProduct=()=>productRows.find(p=>String(p.id)===String(offerSelect?.value||''));
  const previewOffer=()=>{const p=selectedProduct(),base=normalPrice(p),promo=parsePrice(offerPrice?.value);if(!p||promo<=0){if(offerPreview)offerPreview.textContent='Informe o preço promocional para visualizar PIX e parcelamento.';return}if(promo>=base){if(offerPreview)offerPreview.innerHTML='<b style="color:#8b403a">A oferta precisa ficar abaixo de '+money(base)+'.</b>';return}const pix=pixOf(promo),three=Number((promo/3).toFixed(2));if(offerPreview)offerPreview.innerHTML='<b>'+esc(p.name)+'</b><br><span style="text-decoration:line-through;color:#999">'+money(base)+'</span> → <b style="font-size:16px">'+money(promo)+'</b><br>PIX com 5%: <b>'+money(pix)+'</b><br>Cartão: <b>3x de '+money(three)+' sem juros</b><br><small>Também disponível em até 12x conforme as opções exibidas pelo Mercado Pago.</small>'};
  const setOfferForm=(productId,scroll=true)=>{const p=productRows.find(x=>String(x.id)===String(productId));if(!p)return;const o=offerByProduct[String(p.id)];adminProductPromoEditId=o?String(o.id):'';offerSelect.value=String(p.id);offerRegular.value=money(normalPrice(p));offerPrice.value=o?Number(o.promo_price).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}):'';offerStart.value=o?formatAdminDate(o.starts_at):'';offerEnd.value=o?formatAdminDate(o.ends_at):'';offerActive.checked=!!Number(o?.active);if(offerMsg)offerMsg.textContent=o?'Editando a oferta cadastrada para este produto.':'Nova oferta para este produto.';previewOffer();if(scroll)document.getElementById('vaOfferProduct')?.scrollIntoView({behavior:'smooth',block:'center'})};
  if(offerSelect){offerSelect.onchange=()=>setOfferForm(offerSelect.value,false);if(productRows.length)setOfferForm(productRows[0].id,false)}
  ['vaOfferStart','vaOfferEnd'].forEach(id=>bindAdminDateInput(document.getElementById(id)));
  if(offerPrice)offerPrice.oninput=previewOffer;
  document.getElementById('vaOfferClear').onclick=()=>{const p=selectedProduct();adminProductPromoEditId='';if(offerPrice)offerPrice.value='';if(offerStart)offerStart.value='';if(offerEnd)offerEnd.value='';if(offerActive)offerActive.checked=false;if(offerMsg)offerMsg.textContent=p?'Campos limpos. A oferta já salva não foi apagada nem alterada.':'';previewOffer()};
  document.getElementById('vaOfferSave').onclick=async()=>{const btn=document.getElementById('vaOfferSave'),p=selectedProduct();if(!p)return;if(btn)btn.disabled=true;if(offerMsg)offerMsg.textContent='Salvando e validando preços...';try{const start=parseAdminDate(offerStart?.value),end=parseAdminDate(offerEnd?.value);if(!start.ok)throw Error('Data inicial inválida. Cole por exemplo: 01/10/2026 às 09:00.');if(!end.ok)throw Error('Data final inválida. Cole por exemplo: 01/10/2026 às 09:20.');const payload={id:adminProductPromoEditId||undefined,productId:String(p.id),promoPrice:parsePrice(offerPrice.value),startsAt:start.iso,endsAt:end.iso,active:offerActive.checked};const r=await fetch('/api/admin/product-promotions/save',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify(payload)}),j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw Error(j.error||'Não foi possível salvar a oferta.');adminProductPromoEditId='';await loadDashboard();adminView='promotions';renderAdminBody();if(typeof window.refreshProductPromotions==='function')window.refreshProductPromotions({redraw:true}).catch(()=>{})}catch(e){if(btn)btn.disabled=false;if(offerMsg)offerMsg.textContent=adminErrorMessage(e,'Não foi possível salvar a oferta agora. Tente novamente.')}};
  document.querySelectorAll('.vaOfferConfigure').forEach(b=>b.onclick=()=>setOfferForm(b.dataset.product));
  document.querySelectorAll('.vaOfferToggle').forEach(b=>b.onclick=async()=>{b.disabled=true;try{const r=await fetch('/api/admin/product-promotions/toggle',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({id:b.dataset.id,active:b.dataset.active==='1'})}),j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw Error(j.error||'Não foi possível atualizar a oferta.');await loadDashboard();adminView='promotions';renderAdminBody();if(typeof window.refreshProductPromotions==='function')window.refreshProductPromotions({redraw:true}).catch(()=>{})}catch(e){b.disabled=false;alert(adminErrorMessage(e,'Não foi possível atualizar a oferta agora. Tente novamente.'))}});
  const offerSearch=document.getElementById('vaOfferSearch'),offerBox=document.getElementById('vaOfferProducts');if(offerSearch&&offerBox)offerSearch.oninput=()=>{const q=offerSearch.value.trim().toLowerCase(),filtered=!q?productRows:productRows.filter(p=>[p.name,p.brand,p.type,p.id].some(v=>String(v||'').toLowerCase().includes(q)));offerBox.innerHTML=renderOfferProducts(filtered);offerBox.querySelectorAll('.vaOfferConfigure').forEach(b=>b.onclick=()=>setOfferForm(b.dataset.product));offerBox.querySelectorAll('.vaOfferToggle').forEach(b=>b.onclick=async()=>{b.disabled=true;try{const r=await fetch('/api/admin/product-promotions/toggle',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({id:b.dataset.id,active:b.dataset.active==='1'})}),j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw Error(j.error||'Não foi possível atualizar a oferta.');await loadDashboard();adminView='promotions';renderAdminBody()}catch(e){b.disabled=false;alert(adminErrorMessage(e,'Não foi possível atualizar a oferta agora. Tente novamente.'))}})};
  return
 }
 if(adminView==='system'){
  const s=d.system||{},logs=d.auditLog||[];
  const state=(ok,detail='')=>'<span class="vaChip '+(ok?'ok':'bad')+'">'+(ok?'OK':'ATENÇÃO')+'</span>'+(detail?'<br><small>'+esc(detail)+'</small>':'');
  const services=[
   ['Banco D1',!!s.database,'Banco conectado'],
   ['Mercado Pago',!!s.mercadoPago,s.mercadoPago?'Modo '+String(s.mercadoPagoMode||'—')+' · token + chave pública':(!s.mercadoPagoAccessToken?'Access Token ausente':(!s.mercadoPagoPublicKey?'Chave pública ausente':(String(s.mercadoPagoMode||'')!=='PRODUÇÃO'?'Modo de teste ativo':'Configuração incompleta')))],
   ['EnvioEcom',!!s.envioEcom&&!!s.envioOriginCep,(s.envioEcom&&s.envioOriginCep)?'Token + CEP de origem':(s.envioEcom?'Token presente · CEP de origem pendente':'Token ausente')],
   ['Resend',!!s.resend,s.resend?'E-mail configurado':'Chave ausente'],
   ['WhatsApp',!!s.whatsapp,s.whatsapp?'Cloud API · '+Number(s.whatsappRecipients||0)+' destinatário(s) · '+String(s.whatsappTemplate||'template'):'Configurar Cloud API · token + Phone Number ID + destinatários'],
   ['Google Analytics',!!s.ga4,s.ga4?'GA4 configurado':'Measurement ID ausente'],
   ['Meta Pixel',!!s.metaPixel,s.metaPixel?'Pixel configurado':'Pixel ID ausente'],
   ['Meta CAPI',!!s.metaCapi,s.metaCapi?'Servidor configurado · '+String(s.metaGraphVersion||'API'):(s.metaPixel?'Token CAPI ausente':'Aguardando Pixel + token CAPI')],
   ['HTTPS',!!s.https,s.https?'HSTS + HTTPS':'Revisar segurança'],
   ['Domínio',s.canonicalHost==='www.valenzaparfums.com.br',s.canonicalHost||'—']
  ];
  const actionLabel=a=>({test_orders_deleted:'Pedidos de teste apagados',promotion_save:'Campanha salva',promotion_toggle:'Campanha ativada/desativada',product_promotion_save:'Oferta de produto salva',product_promotion_toggle:'Oferta de produto ativada/desativada',product_update:'Produto atualizado',opportunity_email:'E-mail de recuperação enviado',opportunity_contacted:'Oportunidade contatada',opportunity_archive:'Oportunidade arquivada',notifications_read:'Alertas marcados como lidos',admin_credential_created:'Acesso administrativo criado',admin_password_changed:'Senha administrativa alterada',price_update:'Preço normal alterado',product_remove:'Produto excluído da loja',product_restore:'Produto restaurado',daily_report_send:'Relatório diário enviado',operational_email_test:'Teste de e-mail operacional'}[a]||String(a||'Ação administrativa'));
  const detailText=x=>{try{const q=JSON.parse(x.detail_json||'{}');if(x.action==='test_orders_deleted')return Number(q.count||0)+' pedido(s) · '+Number(q.restoredUnits||0)+' un. devolvida(s)';if(x.action==='promotion_save')return (q.title||'Campanha')+(q.active?' · ativa':' · inativa');if(x.action==='promotion_toggle')return q.active?'Campanha ativada':'Campanha desativada';if(x.action==='product_promotion_save')return (q.productName||q.productId||'Produto')+' · '+money(q.regularPrice)+' → '+money(q.promoPrice)+(q.active?' · ativa':' · inativa');if(x.action==='product_promotion_toggle')return (q.productId||'Produto')+(q.active?' · oferta ativada':' · oferta desativada');if(x.action==='product_update')return (q.productName||q.productId||'Produto')+' · '+money(q.oldPrice)+' → '+money(q.price)+' · estoque '+Number(q.oldStock||0)+' → '+Number(q.stock||0);if(x.action==='opportunity_email')return String(q.customerEmail||'Cliente')+' · '+money(q.subtotal);if(x.action==='opportunity_contacted')return 'Contato registrado';if(x.action==='opportunity_archive')return 'Oportunidade arquivada';if(x.action==='notifications_read')return Number(q.count||0)+' alerta(s)';if(x.action==='admin_credential_created')return 'Usuário '+String(q.username||'administrativo');if(x.action==='admin_password_changed')return 'Senha do usuário '+String(q.username||'administrativo')+' alterada';if(x.action==='price_update')return (q.productName||q.productId||'Produto')+' · '+money(q.oldPrice)+' → '+money(q.price);if(x.action==='product_remove')return (q.productName||q.productId||'Produto')+' removido da loja';if(x.action==='product_restore')return (q.productName||q.productId||'Produto')+' restaurado';if(x.action==='daily_report_send')return 'Relatório de '+String(q.date||'hoje')+' enviado para '+Number((q.recipients||[]).length)+' administrador(es)';if(x.action==='operational_email_test')return 'Teste enviado para '+String(q.email||'administrador');return''}catch{return''}};
  body.innerHTML='<div class="vaPanel" style="margin-bottom:12px"><h3>Sistema & auditoria</h3><p style="font-size:9px;color:#777;line-height:1.6;margin:0">Este painel mostra se as integrações essenciais estão configuradas. Ele não exibe tokens, senhas ou chaves e não faz cobranças nem cria postagens para testar os serviços.</p></div><div class="vaPanel" style="margin-bottom:12px"><h3>Saúde da configuração</h3><div style="overflow:auto"><table class="vaTable"><thead><tr><th>SERVIÇO</th><th>STATUS</th></tr></thead><tbody>'+services.map(x=>'<tr><td><b>'+esc(x[0])+'</b></td><td>'+state(x[1],x[2])+'</td></tr>').join('')+'</tbody></table></div></div><div class="vaPanel"><h3>Histórico administrativo</h3>'+(logs.length?'<div class="vaList">'+logs.map(x=>'<div class="vaRow"><div><b>'+esc(actionLabel(x.action))+'</b><br><small>'+esc(detailText(x))+'</small></div><div style="text-align:right"><small>'+dt(x.created_at)+'</small></div></div>').join('')+'</div>':'<div class="vaEmpty">O histórico começa a ser registrado a partir desta atualização.</div>')+'</div>';
  const security=document.createElement('div');security.className='vaPanel';security.id='vaAdminSecurity';security.style.marginBottom='12px';security.innerHTML='<h3>Segurança administrativa</h3><p style="font-size:9px;color:#777;line-height:1.6;margin:0 0 12px">Cada administrador possui seu próprio usuário e sua própria senha administrativa. Alterar sua senha não muda a senha da outra pessoa.</p><div style="font-size:10px;margin-bottom:12px"><b>Usuário:</b> '+esc(adminStatusState?.username||'—')+'</div><div class="vaGrid"><div><div class="vaField"><label>SENHA ADMINISTRATIVA ATUAL</label><input id="vaAdminCurrentPassword" type="password" autocomplete="current-password"></div><div class="vaField"><label>NOVA SENHA ADMINISTRATIVA</label><input id="vaAdminNewPassword" type="password" autocomplete="new-password"></div><div class="vaField"><label>CONFIRMAR NOVA SENHA</label><input id="vaAdminConfirmPassword" type="password" autocomplete="new-password"></div><button class="ccBtn" id="vaAdminPasswordSave">ALTERAR SENHA ADMIN</button><div id="vaAdminPasswordMsg" style="font-size:9px;color:#777;margin-top:8px"></div></div><div style="padding:14px;border:1px solid #e2d8ce;background:#fbfaf8;font-size:9px;line-height:1.65;color:#6c625a"><b>IMPORTANTE</b><br>A senha administrativa é separada da senha usada para entrar na conta da loja. Use pelo menos 12 caracteres e não compartilhe sua senha com outro administrador.</div></div>';
  body.prepend(security);
  const saveAdminPassword=document.getElementById('vaAdminPasswordSave');if(saveAdminPassword)saveAdminPassword.onclick=async()=>{const msg=document.getElementById('vaAdminPasswordMsg'),currentPassword=document.getElementById('vaAdminCurrentPassword').value,newPassword=document.getElementById('vaAdminNewPassword').value,confirmPassword=document.getElementById('vaAdminConfirmPassword').value;msg.style.color='#777';msg.textContent='Validando e alterando...';saveAdminPassword.disabled=true;try{const r=await fetch('/api/admin/password',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({currentPassword,newPassword,confirmPassword})}),j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw Error(j.error||'Não foi possível alterar a senha administrativa.');adminStatusState={...(adminStatusState||{}),authenticated:true,configured:true,username:j.username||adminStatusState?.username};document.getElementById('vaAdminCurrentPassword').value='';document.getElementById('vaAdminNewPassword').value='';document.getElementById('vaAdminConfirmPassword').value='';msg.style.color='#326746';msg.textContent=j.message||'Senha administrativa alterada com sucesso.'}catch(e){msg.style.color='#8b403a';msg.textContent=adminErrorMessage(e,'Não foi possível alterar a senha administrativa agora.')}finally{saveAdminPassword.disabled=false}};

  return
 }
 if(adminView==='analytics'){
  const a=d.analytics||{},locations=a.locations||[],sources=a.sources||[],products=a.products||[],daily=a.daily||[],campaigns=a.campaigns||[],social=a.socialChannels30d||[],ig=social.find(x=>x.channel==='instagram')||{},fb=social.find(x=>x.channel==='facebook')||{};
  const cards=[['Visitas 24h',a.sessions24h||0,'Sessões'],['Visitas 7 dias',a.sessions7d||0,'Sessões'],['Visitantes 30 dias',a.visitors30d||0,'Anônimos'],['Conversão 30 dias',(Number(a.conversion30d||0)).toLocaleString('pt-BR',{maximumFractionDigits:2})+'%','Compra / sessão'],['Produtos vistos',a.productViews30d||0,'30 dias'],['Carrinhos',a.addToCart30d||0,'30 dias'],['Checkouts',a.beginCheckout30d||0,'30 dias'],['Compras',a.purchases30d||0,'30 dias']];
  const locHtml=locations.length?locations.map(x=>{const city=esc(x.city||'Cidade não identificada'),region=esc(x.region_code||x.region||x.country||'—');return '<div class="vaAnalyticsRow"><div><b>'+city+'</b><small>'+region+(x.country?' · '+esc(x.country):'')+'</small></div><div class="vaAnalyticsValue">'+Number(x.sessions||0)+' visita(s)</div></div>'}).join(''):'<div class="vaEmpty">Ainda sem localização registrada.</div>';
  const srcHtml=sources.length?sources.map(x=>'<div class="vaAnalyticsRow"><div><b>'+esc(x.source||'direct')+'</b><small>'+esc(x.medium||'none')+'</small></div><div class="vaAnalyticsValue">'+Number(x.sessions||0)+' visita(s)</div></div>').join(''):'<div class="vaEmpty">Ainda sem origem registrada.</div>';
  const campaignHtml=campaigns.length?campaigns.map(x=>'<div class="vaAnalyticsRow"><div><b>'+esc(x.campaign||'Campanha')+'</b><small>'+esc(x.source||'origem não identificada')+' · '+esc(x.medium||'sem meio')+' · '+Number(x.product_sessions||0)+' sessão(ões) de produto</small></div><div class="vaAnalyticsValue">'+Number(x.sessions||0)+' sessão(ões) · '+Number(x.checkouts||0)+' checkout(s)</div></div>').join(''):'<div class="vaEmpty">Nenhuma campanha identificada. Próximos links de Reels, Stories e anúncios precisam de UTM. Sem dados para atribuir vendas.</div>';
  const prodHtml=products.length?products.map(x=>'<div class="vaAnalyticsRow"><div><b>'+esc(x.product_name||x.product_id||'Produto')+'</b><small>'+Number(x.carts||0)+' adição(ões) ao carrinho</small></div><div class="vaAnalyticsValue">'+Number(x.views||0)+' visualização(ões)</div></div>').join(''):'<div class="vaEmpty">Ainda sem visualizações de produtos registradas.</div>';
  const dailyHtml=daily.length?daily.map(x=>{const label=(()=>{try{return new Date(String(x.day)+'T12:00:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})}catch{return esc(x.day)}})();return '<div class="vaAnalyticsRow"><div><b>'+label+'</b><small>'+Number(x.product_views||0)+' produto(s) visto(s) · '+Number(x.checkouts||0)+' checkout(s)</small></div><div class="vaAnalyticsValue">'+Number(x.sessions||0)+' visita(s) · '+Number(x.purchases||0)+' compra(s)</div></div>'}).join(''):'<div class="vaEmpty">A série diária começa a aparecer após as primeiras visitas medidas.</div>';
  body.innerHTML='<div class="vaAnalyticsIntro"><b>Analytics da VALENZA</b><span>O GA4 continua ativo em paralelo. Esta tela usa a medição própria da VALENZA, com consentimento, para mostrar o funil e localização aproximada por cidade/estado. Não armazena IP, endereço, latitude, longitude ou CEP da visita. Os números desta tela começam a contar a partir da ativação desta integração.</span></div><div class="vaMetrics">'+cards.map(x=>'<div class="vaMetric"><span>'+esc(x[0])+'</span><b>'+esc(x[1])+'</b><small>'+esc(x[2])+'</small></div>').join('')+'</div><div class="vaPanel" style="margin-bottom:12px"><h3>Funil · últimos 30 dias</h3><div class="vaFunnel"><div><span>VISUALIZOU PRODUTO</span><b>'+Number(a.productViews30d||0)+'</b></div><div><span>ADICIONOU AO CARRINHO</span><b>'+Number(a.addToCart30d||0)+'</b></div><div><span>INICIOU CHECKOUT</span><b>'+Number(a.beginCheckout30d||0)+'</b></div><div><span>COMPRA RASTREADA</span><b>'+Number(a.purchases30d||0)+'</b></div></div></div><div class="vaAnalyticsGrid"><div class="vaPanel"><h3>Localização das visitas</h3><div class="vaAnalyticsList">'+locHtml+'</div></div><div class="vaPanel"><h3>Origem do tráfego</h3><div class="vaAnalyticsList">'+srcHtml+'</div><h3 style="margin-top:16px">Campanhas rastreadas</h3><div class="vaAnalyticsList">'+campaignHtml+'</div></div><div class="vaPanel"><h3>Produtos mais vistos</h3><div class="vaAnalyticsList">'+prodHtml+'</div></div><div class="vaPanel"><h3>Últimos 7 dias</h3><div class="vaAnalyticsList">'+dailyHtml+'</div></div></div>';
  // Controls are part of the EXISTING Analytics tab; no new panel or extra server.
  const intelligenceBox=document.createElement('div');
  intelligenceBox.className='vaPanel';
  intelligenceBox.style.marginBottom='12px';
  intelligenceBox.innerHTML='<h3>Valenza Intelligence · campanhas e tráfego confiável</h3>'+ 
   '<p style="font-size:10px;line-height:1.7;color:#777">Rastreamento das redes: automático. Você não precisa gerar links para ver visitas vindas do Instagram e Facebook. Esses números não identificam um Reel individual nem representam vendas.</p>'+ 
   '<div class="vaMetrics"><div class="vaMetric"><span>INSTAGRAM · VISITAS</span><b>'+Number(ig.sessions||0)+'</b><small>30 dias · origem detectada</small></div><div class="vaMetric"><span>INSTAGRAM · INTERESSE</span><b>'+Number(ig.product_sessions||0)+'</b><small>Sessões com produto visto · '+Number(ig.checkouts||0)+' checkout(s)</small></div><div class="vaMetric"><span>FACEBOOK · VISITAS</span><b>'+Number(fb.sessions||0)+'</b><small>30 dias · origem detectada</small></div></div>'+ 
   '<p style="font-size:10px;line-height:1.7;color:#777">As sessões de administradores identificados e as marcadas como teste ficam separadas do funil, sem apagar dados. A classificação começou nesta atualização: acessos anteriores podem conter testes. Não considere qualquer visita do ChatGPT automaticamente interna.</p>'+
   '<div class="vaMetrics"><div class="vaMetric"><span>SESSÕES MARCADAS COMO TESTE</span><b>'+Number(a.testSessions30d||0)+'</b><small>Últimos 30 dias · fora do funil</small></div><div class="vaMetric"><span>ORIGEM CHATGPT NÃO CLASSIFICADA</span><b>'+Number(a.unclassifiedChatgpt30d||0)+'</b><small>Pode incluir clientes ou testes antigos</small></div></div>'+
   '<p style="font-size:10px;line-height:1.7;margin:12px 0">📈 <a href="https://valenza-social-admin.aureaperfumes.workers.dev/social/growth" target="_blank" rel="noopener noreferrer">Ver Reels, seguidores e desempenho no painel social existente</a> · requer acesso de administrador do Social Admin. Dados de alcance não são vendas.</p>'+
   '<details id="vaUtmDetails" style="margin-top:8px"><summary style="cursor:pointer;font-size:11px;font-weight:700;padding:8px 0">Opcional: identificar um Reel ou Story específico</summary>'+
    '<div style="display:grid;gap:8px;padding:10px 0">'+
     '<label style="font-size:10px">Link oficial de destino<input id="vaUtmDestination" type="url" value="https://www.valenzaparfums.com.br/" placeholder="https://www.valenzaparfums.com.br/perfume/..." style="display:block;width:100%;margin-top:4px"></label>'+
     '<label style="font-size:10px">Identificação do perfume ou campanha<input id="vaUtmLabel" type="text" placeholder="ex.: sabah-al-ward" maxlength="60" style="display:block;width:100%;margin-top:4px"></label>'+
     '<label style="font-size:10px">Canal<select id="vaUtmType" style="display:block;width:100%;margin-top:4px"><option value="reel">Reel</option><option value="story">Story</option><option value="bio">Bio</option><option value="direct">Direct</option><option value="ads">Anúncio Meta</option></select></label>'+
     '<label style="font-size:10px">Código ou ID da publicação (opcional)<input id="vaUtmContent" type="text" maxlength="60" placeholder="ex.: Df0bvQWRJ6w" style="display:block;width:100%;margin-top:4px"></label>'+
     '<div style="display:flex;flex-wrap:wrap;gap:8px"><button id="vaUtmBuild" class="ccBtn" type="button">GERAR LINK</button><button id="vaUtmCopy" class="ccBtn" type="button" disabled>COPIAR LINK</button></div>'+
     '<textarea id="vaUtmResult" readonly rows="3" style="width:100%;resize:vertical;font-size:10px;box-sizing:border-box" placeholder="O link rastreável aparece aqui"></textarea><div id="vaUtmFeedback" role="status" style="font-size:10px;color:#777">Use este link no sticker do Story, na bio ou no Direct. Links de legendas de feed não são clicáveis.</div>'+
    '</div></details>';
  body.prepend(intelligenceBox);
  const utmDest=intelligenceBox.querySelector('#vaUtmDestination');
  const utmLabel=intelligenceBox.querySelector('#vaUtmLabel');
  const utmType=intelligenceBox.querySelector('#vaUtmType');
  const utmContent=intelligenceBox.querySelector('#vaUtmContent');
  const utmResult=intelligenceBox.querySelector('#vaUtmResult');
  const utmCopy=intelligenceBox.querySelector('#vaUtmCopy');
  const utmFeedback=intelligenceBox.querySelector('#vaUtmFeedback');
  const utmSlug=v=>String(v||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9_-]+/g,'_').replace(/^_+|_+$/g,'').slice(0,60);
  intelligenceBox.querySelector('#vaUtmBuild').onclick=()=>{
   utmCopy.disabled=true;utmResult.value='';
   const label=utmSlug(utmLabel.value),channel=utmType.value;
   if(!label){utmFeedback.textContent='Informe o perfume ou nome da campanha antes de gerar.';return}
   let url;try{url=new URL(utmDest.value.trim())}catch{utmFeedback.textContent='Informe um link HTTPS válido.';return}
   if(url.protocol!=='https:'||!['www.valenzaparfums.com.br','valenzaparfums.com.br'].includes(url.hostname)){
    utmFeedback.textContent='Segurança: utilize somente um link oficial da Valenza.';return
   }
   const medium={reel:'organic_social',story:'story',bio:'bio',direct:'direct_message',ads:'paid_social'}[channel];
   const source=channel==='ads'?'meta':'instagram';
   const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).replace(/-/g,'');
   const unique=utmSlug(utmContent.value);
   // The server already stores campaign, not utm_content: put each publication ID there.
   const campaign=('valenza_'+day+'_'+channel+'_'+label+(unique?'_'+unique:'')).slice(0,120);
   url.searchParams.set('utm_source',source);
   url.searchParams.set('utm_medium',medium);
   url.searchParams.set('utm_campaign',campaign);
   url.searchParams.set('utm_content',channel+'_'+(unique||label));
   utmResult.value=url.toString();utmCopy.disabled=false;
   utmFeedback.textContent='Link gerado sem alterar o site, o Direct ou a agenda. Copie e utilize somente na nova publicação.'
  };
  intelligenceBox.querySelector('#vaUtmCopy').onclick=async()=>{
   if(!utmResult.value)return;
   try{await navigator.clipboard.writeText(utmResult.value);utmFeedback.textContent='Link copiado. Cole no sticker do Story, na bio ou no atendimento.'}
   catch{utmResult.focus();utmResult.select();utmFeedback.textContent='Selecione e copie o link exibido.'}
  };
  return
 }
 body.innerHTML='<div class="vaPanel"><h3>Analytics</h3><p style="font-size:11px;color:#777">Aba indisponível.</p></div>';
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)stopAdminTitleAlert()});
window.valenzaAdminRender=async()=>{
 if(adminSaleAlertsEnabled())ensureAdminSaleAudio(true);
 const s=await status();if(!s){stopAdminSaleWatcher();main().innerHTML='<div class="ccEmpty">Área administrativa indisponível para esta conta.</div>';return}
 if(!s.configured){stopAdminSaleWatcher();lockView('setup');return}
 if(!s.authenticated){stopAdminSaleWatcher();lockView('login');return}
 await loadDashboard();
};
})();