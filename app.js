let D, page='itinerary', mapObj;const $=s=>document.querySelector(s);
async function init(){D=await (await fetch('./data.json')).json();$('#version').textContent='v'+D.version;$('#updated').textContent=`資料版本 ${D.updated} · v${D.version}`;$('#status').textContent=navigator.onLine?'● ONLINE':'● OFFLINE';render();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});}
function card(t,b){return `<article class="card"><h2>${t}</h2>${b}</article>`}
function timetableRows(rows){return `<div class="timetable">${rows.map(r=>`<div class="time-row"><strong>${r.hour}時</strong><div class="time-pills">${r.times.map(t=>`<span class="time-pill">${r.hour}:${String(t).padStart(2,'0')}</span>`).join('')}</div></div>`).join('')}</div>`}
function render(){if(mapObj){mapObj.remove();mapObj=null}let h='';
if(page==='itinerary')h=D.days.map(d=>card(`${d.date}｜${d.title}`,d.events.map(e=>`<div class="item"><span class="tag">${e.time}</span><strong>${e.title}</strong><div class="muted">${e.detail}</div></div>`).join(''))).join('');
if(page==='hotels')h=card('住宿資訊',D.hotels.map(x=>`<div class="item"><strong>${x.name}</strong><span class="tag">${x.area}</span><div class="muted">${x.address}</div><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.name+' '+x.address)}">開啟地圖</a></div>`).join(''));
if(page==='attractions')h=card('景點收藏',D.attractions.map(x=>`<div class="item"><strong>${x.name}</strong><span class="tag">${x.type}</span><div class="muted">${x.area}｜${x.note}</div><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.name+' '+x.address)}">導航</a></div>`).join(''));
if(page==='transport')h=card('交通指南',D.transport.map(x=>`<div class="item"><strong>${x.name}</strong><div class="muted">${x.detail}</div></div>`).join(''))+
card('瀧野公園真106冬季時刻表',`<p class="muted">${D.timetables.takinoOutbound.validity}</p><p class="muted">${D.timetables.displayNote||''}</p><h3>去程｜真駒內站2號乘車處（週末／假日）</h3>${timetableRows(D.timetables.takinoOutbound.weekend)}<p class="muted">${D.timetables.takinoOutbound.note}</p><h3>回程｜公園東口發車，中央口約+1分鐘</h3>${timetableRows(D.timetables.takinoReturn.weekend)}<p class="muted">${D.timetables.takinoReturn.note}</p><a class="btn" target="_blank" rel="noopener" href="${D.timetables.takinoOfficial}">公園官方時刻表</a><a class="btn" target="_blank" rel="noopener" href="${D.timetables.takinoNavitime}">中央巴士路線時刻表</a>`) +
card('美居東京羽田機場飯店接駁',`<p class="muted">飯店提供免費機場接駁巴士，不能預約，可能滿座。請出發前查看最新班次及乘車處，並保留京急線備案。</p><a class="btn" target="_blank" rel="noopener" href="${D.timetables.mercureShuttle}">飯店官方接駁時刻表</a><a class="btn" target="_blank" rel="noopener" href="${D.timetables.mercureAccess}">飯店交通資訊</a>`);
if(page==='dining')h=card('餐廳推薦','<p class="muted">下一階段將依景點步行約10分鐘範圍整理親子、素食、家庭日式及燒烤餐廳。</p>');
if(page==='travel')h=card('旅遊須知',D.travelNotes.map(x=>`<p>${x}</p>`).join('')+'<h3>行李清單</h3>'+D.packing.map(x=>`<label class="item"><input type="checkbox"> ${x}</label>`).join(''));
if(page==='map')h=card('地圖導航',`<p class="muted">地圖會顯示住宿、景點，以及 JR、札幌地鐵、真106巴士和京急線的路線示意。點選地點標記可開啟導航。</p><div class="map-controls"><button data-area="hokkaido" class="active">北海道／札幌</button><button data-area="tokyo">東京</button></div><div id="map"></div><div class="map-note">路線線段是站點間的示意連線，不代表列車實際軌道或巴士道路的精確走向。地圖底圖由 OpenStreetMap 線上載入；離線時仍可閱讀下方站點與交通文字，但底圖不保證可用。</div><h3>路線圖例與站序</h3><div id="routes"></div><h3>地點清單</h3><div id="places"></div>`);
$('#content').innerHTML=h;if(page==='map')initMap('hokkaido');}
const routeGeometry={
 hokkaido:[
  {name:'JR快速Airport／千歲線',color:'#267FA5',coords:[[42.787,141.681],[43.0687,141.3508],[43.039,141.473]],stations:[['新千歲機場',42.787,141.681],['札幌',43.0687,141.3508],['新札幌',43.039,141.473]],note:'新千歲機場 → 札幌 → 新札幌'},
  {name:'地鐵東西線（AOAO方案）',color:'#D49A42',coords:[[43.039,141.473],[43.060,141.354]],stations:[['新札幌',43.039,141.473],['大通',43.060,141.354]],note:'新札幌 → 大通；AOAO步行約3分鐘'},
  {name:'地鐵東西線（白色戀人公園方案）',color:'#D49A42',coords:[[43.039,141.473],[43.088,141.277]],stations:[['新札幌',43.039,141.473],['宮之澤',43.088,141.277]],note:'新札幌 → 宮之澤；白色戀人公園步行約7分鐘'},
  {name:'地鐵南北線',color:'#4C8B70',coords:[[43.0687,141.3508],[43.060,141.354],[42.990,141.356]],stations:[['札幌',43.0687,141.3508],['大通',43.060,141.354],['真駒內',42.990,141.356]],note:'札幌／大通 → 真駒內'},
  {name:'中央巴士真106',color:'#9B6BB3',coords:[[42.990,141.356],[42.912,141.365]],stations:[['真駒內站',42.990,141.356],['瀧野公園中央口',42.912,141.365]],note:'真駒內 → 瀧野公園中央口；示意連線'}
 ],
 tokyo:[
  {name:'京急線（品川方向）',color:'#C45B5B',coords:[[35.5494,139.7798],[35.55196,139.74326],[35.6285,139.7387]],stations:[['羽田機場',35.5494,139.7798],['大鳥居',35.55196,139.74326],['品川',35.6285,139.7387]],note:'羽田機場 → 品川；Aqua Park由高輪口步行約2分鐘'},
  {name:'京急線（飯店方向）',color:'#C45B5B',coords:[[35.5494,139.7798],[35.55196,139.74326]],stations:[['羽田機場',35.5494,139.7798],['大鳥居',35.55196,139.74326]],note:'羽田機場 → 大鳥居；飯店步行約4分鐘'}
 ]};
function initMap(area){if(mapObj)mapObj.remove();const el=$('#map');if(!el||!window.L){el.innerHTML='目前無法載入線上地圖，請檢查網路連線。';return}
const pts=D.mapPoints.filter(p=>area==='tokyo'?p.lat<40:p.lat>40);const center=area==='tokyo'?[35.59,139.74]:[43.02,141.43];mapObj=L.map('map').setView(center,area==='tokyo'?11:10);L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap'}).addTo(mapObj);
const allBounds=[];
pts.forEach(p=>{const m=L.marker([p.lat,p.lng]).addTo(mapObj);m.bindPopup(`<b>${p.name}</b><br>${p.day}<br><a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}">開啟導航</a>`);allBounds.push([p.lat,p.lng])});
const geos=routeGeometry[area]||[];geos.forEach(r=>{L.polyline(r.coords,{color:r.color,weight:5,opacity:.82,dashArray:r.name.includes('巴士')?'8 7':null}).addTo(mapObj).bindPopup(`<b>${r.name}</b><br>${r.note}`);r.stations.forEach(s=>{L.circleMarker([s[1],s[2]],{radius:5,color:r.color,weight:2,fillColor:'#fff',fillOpacity:1}).addTo(mapObj).bindPopup(`<b>${s[0]}</b><br>${r.name}`);allBounds.push([s[1],s[2]])})});
if(allBounds.length)mapObj.fitBounds(allBounds,{padding:[28,28]});
$('#routes').innerHTML=geos.map(r=>`<div class="route-line"><span class="line-swatch" style="background:${r.color}"></span><div><strong>${r.name}</strong><div class="muted">${r.note}</div></div></div>`).join('');
$('#places').innerHTML=pts.map(p=>`<div class="item"><strong>${p.name}</strong><span class="tag">${p.day}</span><div class="muted">${p.city}</div><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}">地圖／導航</a></div>`).join('');
document.querySelectorAll('[data-area]').forEach(b=>{b.classList.toggle('active',b.dataset.area===area);b.onclick=()=>initMap(b.dataset.area)});}
$('#nav').addEventListener('click',e=>{const p=e.target.dataset.page;if(!p)return;page=p;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b===e.target));render()});
$('#search').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();if(!q){render();return}const rows=[...D.days,...D.hotels,...D.attractions,...D.transport];const hits=rows.filter(x=>JSON.stringify(x).toLowerCase().includes(q));$('#content').innerHTML=card('搜尋結果',hits.map(x=>`<div class="item"><strong>${x.title||x.name||x.date}</strong><div class="muted">${x.detail||x.note||x.area||''}</div></div>`).join('')||'沒有符合的資料')});
$('#checkUpdate').onclick=async()=>{try{const n=await(await fetch('./data.json?v='+Date.now(),{cache:'no-store'})).json();alert(n.version===D.version?'目前已是最新版':'網站有新版，請重新整理')}catch(e){alert('目前無法檢查更新')}};
init().catch(()=>$('#content').textContent='載入失敗，請重新整理');
