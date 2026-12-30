let D,page='itinerary',diningRegion=null;const $=s=>document.querySelector(s);
const saved=()=>{try{return JSON.parse(localStorage.getItem('tn-favs')||'[]')}catch(e){return[]}};
function isFav(id){return saved().includes(id)}
function toggleFav(id){let a=saved();a=a.includes(id)?a.filter(x=>x!==id):[...a,id];localStorage.setItem('tn-favs',JSON.stringify(a));render()}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function init(){D=await(await fetch('./data.json')).json();$('#version').textContent='v'+D.version;$('#updated').textContent=`資料版本 ${D.updated} · v${D.version}`;status();render();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});window.addEventListener('online',status);window.addEventListener('offline',status)}
function status(){$('#status').textContent=navigator.onLine?'● ONLINE':'● OFFLINE｜離線資料可用'}
function card(t,b){return `<article class="card"><h2>${t}</h2>${b}</article>`}
function btn(url,label){return `<a class="btn" target="_blank" rel="noopener" href="${url}">${label}</a>`}
function mapLink(x){return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.name+' '+(x.address||''))}`}
function timetableRows(rows){return `<div class="timetable">${rows.map(r=>`<div class="time-row"><strong>${r.hour}時</strong><div class="time-pills">${r.times.map(t=>`<span class="time-pill">${r.hour}:${String(t).padStart(2,'0')}</span>`).join('')}</div></div>`).join('')}</div>`}
function favButton(id){return `<button class="fav-btn ${isFav(id)?'saved':''}" data-fav="${id}" aria-label="收藏">${isFav(id)?'★ 已收藏':'☆ 收藏'}</button>`}
function detailBlock(x){let wh=x.weeklyHours||{};if(x.id==='aqua')return `<p class="food-description">${esc(x.hours)}</p>`;return `<div class="detail-grid"><div><small>開放時間</small>${esc(x.hours||'依官方公告')}</div><div><small>票價</small>${esc(x.price||'依官方公告')}</div><div><small>預約</small>${esc(x.reservation||'依官方規定')}</div><div><small>親子提醒</small>${esc(x.family||x.note||'')}</div></div>${wh.days?`<h4>一週營業時間｜${esc(wh.label||'')}</h4><div class="week-hours">${wh.days.map(r=>`<div><b>${esc(r[0])}</b><span>${esc(r[1])}</span></div>`).join('')}</div><p class="muted">${esc(wh.note||'')}</p><p class="source-note">營業時間來源：<a href="${esc(x.hoursSource||'#')}" target="_blank" rel="noopener">官方營業資訊</a></p>`:''}` }
function render(){let h='';
if(page==='itinerary')h=D.days.map(d=>card(`${d.date}｜${d.title}`,d.events.map(e=>`<div class="item"><span class="tag">${esc(e.time)}</span><strong>${esc(e.title)}</strong><div class="muted">${esc(e.detail)}</div></div>`).join(''))).join('');
if(page==='hotels')h=card('住宿資訊',D.hotels.map(x=>`<div class="item"><strong>${esc(x.name)}</strong><span class="tag">${esc(x.area)}</span><div class="muted">${esc(x.address)}</div>${btn(mapLink(x),'開啟地圖')} <button class="copy-btn" data-copy="${esc(x.address)}">複製地址</button></div>`).join(''));
if(page==='attractions')h=card('景點收藏｜資訊直接呈現・★ 可加入收藏',`<p class="muted">不用逐一點入景點；開放時間、票價、親子資訊及導航入口直接整理在色塊卡片中。</p><div class="attraction-grid">${D.attractions.map(x=>{const icons={science:'🔬',aoao:'🐧',takino:'❄️',aqua:'🐠',shiroi:'🍫'};const tones={science:'blue',aoao:'aqua',takino:'snow',aqua:'ocean',shiroi:'cream'};return `<article class="attraction-card tone-${tones[x.id]||'green'}"><div class="attraction-banner"><span class="attraction-icon">${icons[x.id]||'📍'}</span><div><span class="attraction-area">${esc(x.area)}</span><h3>${esc(x.name)}</h3><span class="tag">${esc(x.type)}</span></div>${favButton(x.id||x.name)}</div><div class="attraction-content"><div class="attraction-highlight"><small>景點特色</small><p>${esc(x.note||'親子景點')}</p></div>${x.id==='aqua'?`<div class="attraction-info accent"><small>入場資訊</small><strong>${esc(x.hours)}</strong></div>`:`<div class="attraction-facts"><div><small>開放時間</small><strong>${esc(x.hours||'依官方公告')}</strong></div><div><small>票價</small><strong>${esc(x.price||'依官方公告')}</strong></div><div><small>預約方式</small><strong>${esc(x.reservation||'依官方規定')}</strong></div><div><small>親子資訊</small><strong>${esc(x.family||'請參考官方資訊')}</strong></div></div>${x.weeklyHours?.days?`<div class="attraction-hours"><small>${esc(x.weeklyHours.label||'每週開放時間')}</small><div class="hours-pills">${x.weeklyHours.days.map(r=>`<span><b>${esc(r[0])}</b>${esc(r[1])}</span>`).join('')}</div></div>`:''}`}<div class="attraction-address"><small>地址</small>${esc(x.address||'')}</div><div class="attraction-actions">${btn(mapLink(x),'Google Maps 導航')}${x.hoursSource?btn(x.hoursSource,'官方資訊'):''}<button class="copy-btn" data-copy="${esc(x.address||'')}">複製地址</button></div></div></article>`}).join('')}</div>`);
if(page==='dining'){
 if(!diningRegion){
  h=card('美食推薦｜先選擇地區',`<p class="muted">區域優先分類。進入地區後，再依料理種類排列；每家店以視覺圖卡呈現。</p><div class="region-grid">${(D.diningRegions||[]).map(r=>{let count=D.dining.filter(x=>x.regionId===r.id).length;return `<button class="region-card" data-region="${esc(r.id)}"><span class="region-emoji">${r.emoji}</span><span class="region-name">${esc(r.name)}</span><span class="region-sub">${esc(r.subtitle)}</span><span class="region-count">${count} 個選項　→</span></button>`}).join('')}</div>`);
 }else{
  const region=(D.diningRegions||[]).find(r=>r.id===diningRegion);const rows=D.dining.filter(x=>x.regionId===diningRegion);
  const order=D.diningCategoryOrder||[];const groups=[...new Set(rows.map(x=>x.foodGroup||'其他餐飲'))].sort((a,b)=>{let ia=order.indexOf(a),ib=order.indexOf(b);return (ia<0?999:ia)-(ib<0?999:ib)});
  const emoji=x=>x.foodEmoji||'🍴';
  const mapUrl=x=>`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.name+' '+(x.address||''))}`;
  const cardHtml=x=>`<article class="restaurant-card"><div class="restaurant-visual" role="img" aria-label="${esc(x.name)}：${esc(x.foodGroup)}示意圖"><span class="visual-emoji">${emoji(x)}</span><span class="visual-label">料理類型示意</span><span class="visual-brand">${esc(x.name)}</span></div><div class="restaurant-body"><div class="restaurant-title-row"><div><h4>${esc(x.name)}</h4><span class="tag">${esc(x.foodGroup)}</span></div>${favButton(x.id)}</div><p class="restaurant-food">${esc(x.mainFood||x.note||'餐點資訊請參考官方菜單')}</p><p class="muted">${esc(x.area||'')}｜${esc(x.walk||'')}</p><p class="muted">${esc(x.address||'')}</p><div class="restaurant-actions">${x.source?btn(x.source,x.sourceLabel||'官方店家資訊'):''}${x.menuSource?btn(x.menuSource,'官方菜單／餐點'):''}${btn(mapUrl(x),'Google Maps 導航')}${btn(x.mapsPhotos||mapUrl(x),'Google Maps 店家照片')}</div><p class="source-note">${esc(x.officialPhotoStatus||'圖片來源：官方資訊頁；Google Maps 僅提供照片瀏覽連結。')}</p></div></article>`;
  h=card(`<button class="back-region" id="backRegions">← 所有地區</button>${esc(region?.name||'餐廳推薦')}`,`<p class="muted">${esc(region?.description||'依料理種類排列')}</p>${groups.map(g=>`<section class="food-group"><h3>${esc(g)}</h3><div class="restaurant-grid">${rows.filter(x=>(x.foodGroup||'其他餐飲')===g).map(cardHtml).join('')}</div></section>`).join('')}`);
 }
}
if(page==='transport')h=card('交通指南',D.transport.map(x=>`<div class="item"><strong>${esc(x.name)}</strong><div class="muted">${esc(x.detail)}</div></div>`).join(''))+
card('瀧野公園真106冬季時刻表',`<p class="muted">${esc(D.timetables.takinoOutbound.validity)}</p><p class="muted">${esc(D.timetables.displayNote||'')}</p><h3>去程｜真駒內站2號乘車處（週末／假日）</h3>${timetableRows(D.timetables.takinoOutbound.weekend)}<p class="muted">${esc(D.timetables.takinoOutbound.note)}</p><h3>回程｜公園東口發車，中央口約+1分鐘</h3>${timetableRows(D.timetables.takinoReturn.weekend)}<p class="muted">${esc(D.timetables.takinoReturn.note)}</p>${btn(D.timetables.takinoOfficial,'公園官方時刻表')} ${btn(D.timetables.takinoNavitime,'中央巴士時刻表')}`)+
card('美居東京羽田機場飯店接駁',`<p class="muted">飯店提供免費機場接駁巴士，不能預約，可能滿座。請出發前查看最新班次及乘車處，並保留京急線備案。</p>${btn(D.timetables.mercureShuttle,'飯店官方接駁時刻表')} ${btn(D.timetables.mercureAccess,'飯店交通資訊')}`);
if(page==='travel')h=card('旅遊須知',D.travelNotes.map(x=>`<p>${esc(x)}</p>`).join('')+'<h3>行李清單</h3>'+D.packing.map((x,i)=>`<label class="check-item"><input type="checkbox" data-pack="${i}" ${localStorage.getItem('tn-pack-'+i)==='1'?'checked':''}> ${esc(x)}</label>`).join(''));
$('#content').innerHTML=h;

// Delegate region navigation after content is rendered. Binding before innerHTML
// replacement caused the region cards to look clickable but do nothing.
$('#content').onclick=e=>{
 const regionButton=e.target.closest('[data-region]');
 if(regionButton){diningRegion=regionButton.dataset.region;render();return;}
 if(e.target.closest('#backRegions')){diningRegion=null;render();return;}
};

document.querySelectorAll('[data-fav]').forEach(b=>b.onclick=()=>toggleFav(b.dataset.fav));
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='已複製'}catch(e){b.textContent='請手動複製'}});
document.querySelectorAll('[data-pack]').forEach(b=>b.onchange=()=>localStorage.setItem('tn-pack-'+b.dataset.pack,b.checked?'1':'0'));
}
$('#nav').addEventListener('click',e=>{const p=e.target.dataset.page;if(!p)return;page=p;if(page!=='dining')diningRegion=null;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b===e.target));render()});
$('#search').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();if(!q){render();return}const rows=[...D.days,...D.hotels,...D.attractions,...D.dining,...D.transport];const hits=rows.filter(x=>JSON.stringify(x).toLowerCase().includes(q));$('#content').innerHTML=card('搜尋結果',hits.map(x=>`<div class="item"><strong>${esc(x.title||x.name||x.date)}</strong><div class="muted">${esc(x.detail||x.note||x.area||'')}</div></div>`).join('')||'沒有符合的資料')});
$('#checkUpdate').onclick=async()=>{try{const n=await(await fetch('./data.json?v='+Date.now(),{cache:'no-store'})).json();alert(n.version===D.version?'目前已是最新版':'網站有新版，請重新整理')}catch(e){alert('目前無法檢查更新')}};
init().catch(()=>$('#content').textContent='載入失敗，請重新整理');
