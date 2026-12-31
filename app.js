let D,page='home',diningRegion=null,emergencyModule=null;const $=s=>document.querySelector(s);
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function init(){D=await(await fetch('./data.json')).json();$('#version').textContent='v'+D.version;$('#updated').textContent=`資料版本 ${D.updated} · v${D.version}`;status();render();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});window.addEventListener('online',status);window.addEventListener('offline',status)}
function status(){$('#status').textContent=navigator.onLine?'● ONLINE':'● OFFLINE｜離線資料可用'}
function card(t,b,id=''){return `<article class="card" ${id?`id="${id}"`:''}><h2>${t}</h2>${b}</article>`}
function btn(url,label){return `<a class="btn" target="_blank" rel="noopener" href="${url}">${label}</a>`}
function mapLink(x){return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.name+' '+(x.address||''))}`}
function freePhoto(url,alt,cls=''){return `<img class="${cls}" src="${url}" alt="${esc(alt)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.display='none'">`}
const PHOTO={
 hero:'https://images.unsplash.com/photo-1483347756197-71ef80e95f73?auto=format&fit=crop&w=1600&q=82',
 hotel:'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
 food:'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=80',
 attraction:'https://images.unsplash.com/photo-1517760444937-f6397edcbbcd?auto=format&fit=crop&w=900&q=80',
 transport:'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=900&q=80',
 packing:'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
 emergency:'https://images.unsplash.com/photo-1517299321609-52687d1bc55a?auto=format&fit=crop&w=900&q=80',
 aquarium:'https://images.unsplash.com/photo-1535591273668-578e31182c4f?auto=format&fit=crop&w=900&q=80',
 snow:'https://images.unsplash.com/photo-1418985991508-e47386d96a71?auto=format&fit=crop&w=900&q=80',
 coffee:'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
 burger:'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80',
 bbq:'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80',
 dessert:'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=80',
 noodles:'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=80'
};
function restaurantPhoto(x){const g=(x.foodGroup||'')+' '+(x.mainFood||'');if(/壽司|海鮮|迴轉/.test(g))return PHOTO.food;if(/燒肉|燒烤|烤肉|濱燒/.test(g))return PHOTO.bbq;if(/甜點|蛋糕|冰淇淋|巧克力/.test(g))return PHOTO.dessert;if(/拉麵|麵|烏龍|蕎麥/.test(g))return PHOTO.noodles;if(/漢堡|洋食/.test(g))return PHOTO.burger;if(/咖啡|輕食/.test(g))return PHOTO.coffee;return PHOTO.food}
function attractionPhoto(x){if(x.id==='aoao'||x.id==='aqua')return PHOTO.aquarium;if(x.id==='takino')return PHOTO.snow;if(x.id==='shiroi')return PHOTO.dessert;return PHOTO.attraction}
function timetableRows(rows){return `<div class="timetable">${rows.map(r=>`<div class="time-row"><strong>${r.hour}時</strong><div class="time-pills">${r.times.map(t=>`<span class="time-pill">${r.hour}:${String(t).padStart(2,'0')}</span>`).join('')}</div></div>`).join('')}</div>`}
function detailBlock(x){let wh=x.weeklyHours||{};if(x.id==='aqua')return `<p class="food-description">${esc(x.hours)}</p>`;return `<div class="detail-grid"><div><small>開放時間</small>${esc(x.hours||'依官方公告')}</div><div><small>票價</small>${esc(x.price||'依官方公告')}</div><div><small>預約</small>${esc(x.reservation||'依官方規定')}</div><div><small>親子提醒</small>${esc(x.family||x.note||'')}</div></div>${wh.days?`<h4>一週營業時間｜${esc(wh.label||'')}</h4><div class="week-hours">${wh.days.map(r=>`<div><b>${esc(r[0])}</b><span>${esc(r[1])}</span></div>`).join('')}</div><p class="muted">${esc(wh.note||'')}</p><p class="source-note">營業時間來源：<a href="${esc(x.hoursSource||'#')}" target="_blank" rel="noopener">官方營業資訊</a></p>`:''}` }
function render(){let h='';document.querySelectorAll('#nav button').forEach(x=>x.classList.toggle('active',x.dataset.page===page));
if(page==='home'){
 const tiles=[['itinerary','行程總覽','Day 1–Day 5・每日交通整合',PHOTO.transport,'🗓️'],['hotels','住宿資訊','飯店位置・出口・入住資訊',PHOTO.hotel,'🏨'],['dining','餐廳推薦','先看料理照片，再挑選餐廳',PHOTO.food,'🍽️'],['attractions','景點資訊','景點特色・活動・導航',PHOTO.attraction,'🏔️'],['travel','行李清單','出發前逐項確認',PHOTO.packing,'🧳'],['emergency','旅行應變中心','暴雪・室內備案・保險',PHOTO.emergency,'🆘']];
 const tileHtml=tiles.map(t=>`<button class="home-tile" data-homepage="${t[0]}"><span class="home-tile-photo" style="background-image:linear-gradient(180deg,transparent 25%,rgba(20,29,23,.62)),url('${t[3]}')"><span class="home-tile-icon">${t[4]}</span></span><span class="home-tile-copy"><strong>${t[1]}</strong><small>${t[2]}</small></span><span class="home-tile-arrow">↗</span></button>`).join('');
 h=`<section class="home-hero" style="background-image:linear-gradient(90deg,rgba(28,40,31,.66),rgba(28,40,31,.12)),url('${PHOTO.hero}')"><div class="hero-copy"><span>TRAVEL JOURNAL · FAMILY EDITION</span><h1>北海道・東京<br>親子旅行手冊</h1><p>把旅程需要的資訊，收進同一本筆記。</p><b>5 DAYS · WINTER TRIP</b></div></section><section class="home-section"><div class="section-heading"><div><span>EXPLORE YOUR TRIP</span><h2>旅行資訊</h2></div><p>選擇分類，快速找到需要的內容</p></div><div class="home-grid">${tileHtml}</div></section><section class="home-itinerary"><div class="section-heading"><div><span>THE JOURNEY</span><h2>行程總覽</h2></div><button data-homepage="itinerary">完整行程　→</button></div><div class="home-day-list">${D.days.map(d=>`<button class="home-day" data-homepage="itinerary"><span>${esc(d.date)}</span><strong>${esc(d.title)}</strong><b>›</b></button>`).join('')}</div></section>`;
 $('#nav').style.display='none';
}else $('#nav').style.display='flex';
if(page==='itinerary'){
 const transportByDay={
  'Day 1':[{icon:'✈️',name:'抵達新千歲機場',detail:'依航班抵達航廈；Air Terminal Hotel 位於新千歲機場國內線航廈內。'}],
  'Day 2':[D.transport[0],D.transport[1]],
  'Day 3':[D.transport[2],D.transport[3]],
  'Day 4':[D.transport[0],D.transport[4]],
  'Day 5':[D.transport[5],D.transport[4]]
 };
 const transportIcon=n=>/JR|京急/.test(n)?'🚆':/地鐵/.test(n)?'🚇':/巴士|接駁/.test(n)?'🚌':'🚕';
 h=D.days.map(d=>{const ts=transportByDay[d.date]||[];let extra='';
  if(d.date==='Day 3')extra=`<div class="day-transport-extra"><strong>🕒 瀧野公園巴士時刻表</strong><p>${esc(D.timetables.takinoOutbound.validity)}｜週末／假日班次</p><h4>去程｜真駒內站 2 號乘車處</h4>${timetableRows(D.timetables.takinoOutbound.weekend)}<p class="muted">${esc(D.timetables.takinoOutbound.note)}</p><h4>回程｜公園東口發車，中央口約 +1 分鐘</h4>${timetableRows(D.timetables.takinoReturn.weekend)}<p class="muted">${esc(D.timetables.takinoReturn.note)}</p>${btn(D.timetables.takinoOfficial,'公園官方時刻表')} ${btn(D.timetables.takinoNavitime,'中央巴士時刻表')}</div>`;
  if(d.date==='Day 5')extra=`<div class="day-transport-extra"><strong>🚌 美居飯店免費機場接駁</strong><p>不可預約、可能滿座；請查看官方班表與乘車處，並保留京急線備案。</p>${btn(D.timetables.mercureShuttle,'飯店官方接駁時刻表')} ${btn(D.timetables.mercureAccess,'飯店交通資訊')}</div>`;
  return card(`${d.date}｜${d.title}`,`${d.events.map(e=>`<div class="item"><span class="tag">${esc(e.time)}</span><strong>${esc(e.title)}</strong><div class="muted">${esc(e.detail)}</div></div>`).join('')}<section class="day-transport"><h3>🚉 今日交通資訊</h3>${ts.map(t=>`<div class="day-transport-row"><span class="day-transport-icon">${t.icon||transportIcon(t.name)}</span><div><strong>${esc(t.name)}</strong><p>${esc(t.detail)}</p></div></div>`).join('')}${extra}</section>`);
 }).join('');
}
if(page==='hotels')h=card('住宿資訊',D.hotels.map(x=>`<div class="item hotel-item"><strong>${esc(x.name)}</strong><span class="tag">${esc(x.area)}</span><div class="muted">${esc(x.address)}</div>${x.stationAccess?`<div class="hotel-access-panel"><h3>🚉 最近的札幌站出口</h3><strong>${esc(x.stationAccess.nearestExit)}</strong><p>${esc(x.stationAccess.walk)}</p><h4>❄️ 雪天地下通道走法</h4><ol class="hotel-route-steps">${x.stationAccess.steps.map(t=>`<li>${esc(t)}</li>`).join('')}</ol><h4>飯店官方地下通道路線圖</h4><p class="muted">官方英文路線圖（含 West Ticket Gate、Wakasaimo、i Café 等地標）。點擊後以手機瀏覽器或 PDF 閱讀器開啟，可放大查看路線。</p>${btn(x.stationAccess.mapPdf,'🗺️ 開啟飯店官方地下通道路線圖（PDF）')}</div>`:''}${x.airportBus?`<div class="hotel-bus-note"><b>🚌 新千歲機場巴士最近下車點</b><strong>${esc(x.airportBus.stop)}</strong><p>${esc(x.airportBus.detail)}</p>${btn(x.airportBus.url,'巴士官方路線／站點')} ${btn(x.airportBus.map,'飯店地圖')}</div>`:''}${btn(mapLink(x),'開啟地圖')} <button class="copy-btn" data-copy="${esc(x.address)}">複製地址</button></div>`).join(''));
if(page==='attractions')h=card('景點資訊｜活動、票價與親子體驗',`<p class="muted">用圖示快速辨識活動類型、費用及是否適合親子；活動標示以官方資料為準。</p><div class="activity-legend"><span>👨‍👩‍👧 適合親子</span><span>🆓 免費／門票內</span><span>💴 額外付費</span><span>🧒 年齡／身高限制</span><span>🕒 固定時段</span></div><div class="attraction-grid">${D.attractions.map(x=>{const icons={science:'🔬',aoao:'🐧',takino:'❄️',aqua:'🐬',shiroi:'🍫'};const tones={science:'blue',aoao:'aqua',takino:'snow',aqua:'ocean',shiroi:'cream'};const familyText=x.family||x.note||'';const activityIcon=x.id==='science'?'🧪':x.id==='aoao'?'🐧':x.id==='takino'?'❄️':x.id==='aqua'?'🐬':'🍪';const activities=familyText.split(/[；。]/).map(t=>t.trim()).filter(Boolean);return `<article class="attraction-card tone-${tones[x.id]||'green'}"><div class="attraction-banner photo-attraction-banner" style="background-image:linear-gradient(90deg,rgba(29,39,31,.78),rgba(29,39,31,.12)),url('${attractionPhoto(x)}')"><span class="attraction-icon">${icons[x.id]||'📍'}</span><div><span class="attraction-area">${esc(x.area)}</span><h3>${esc(x.name)}</h3><span class="tag">${esc(x.type)}</span></div></div><div class="attraction-content"><div class="attraction-highlight"><small>景點特色</small><p>${esc(x.note||'')}</p></div><div class="attraction-facts"><div><small>🕒 開放時間</small><strong>${esc(x.hours||'請查看官方當日資訊')}</strong></div><div><small>🎟️ 入場票價</small><strong>${esc(x.price||'請查看官方票價頁')}</strong></div></div><section class="activity-list"><h4>🎯 親子活動與體驗</h4>${activities.map((a,i)=>`<div class="activity-row"><span class="activity-type-icon">${activityIcon}</span><div class="activity-copy"><strong>${esc(a)}</strong><div class="activity-tags"><span>👨‍👩‍👧 親子參考</span><span>🛈 詳細費用／時段見官方活動頁</span></div></div></div>`).join('')||'<p class="muted">目前沒有可確認的活動明細。</p>'}</section>${x.weeklyHours?.days?`<div class="attraction-hours"><small>${esc(x.weeklyHours.label||'每週開放時間')}</small><div class="hours-pills">${x.weeklyHours.days.map(r=>`<span><b>${esc(r[0])}</b>${esc(r[1])}</span>`).join('')}</div></div>`:''}<div class="attraction-address"><small>📍 地址</small>${esc(x.address||'')}</div><div class="attraction-actions">${btn(mapLink(x),'Google Maps 導航')}${x.hoursSource?btn(x.hoursSource,'官方資訊'):''}<button class="copy-btn" data-copy="${esc(x.address||'')}">複製地址</button></div></div></article>`}).join('')}</div>`);
if(page==='dining'){
 if(!diningRegion){
  h=card('美食推薦｜先選擇地區',`<p class="muted">區域優先分類。進入地區後，再依料理種類排列；每家店以視覺圖卡呈現。</p><div class="region-index">${(D.diningRegions||[]).map(r=>`<button data-region="${esc(r.id)}">${r.emoji} ${esc(r.name)}</button>`).join('')}</div><div class="region-grid">${(D.diningRegions||[]).map(r=>{let count=D.dining.filter(x=>x.regionId===r.id).length;return `<button class="region-card" data-region="${esc(r.id)}"><span class="region-emoji">${r.emoji}</span><span class="region-name">${esc(r.name)}</span><span class="region-sub">${esc(r.subtitle)}</span><span class="region-count">${count} 個選項　→</span></button>`}).join('')}</div>`);
 }else{
  const region=(D.diningRegions||[]).find(r=>r.id===diningRegion);const rows=D.dining.filter(x=>x.regionId===diningRegion);
  const order=D.diningCategoryOrder||[];const groups=[...new Set(rows.map(x=>x.foodGroup||'其他餐飲'))].sort((a,b)=>{let ia=order.indexOf(a),ib=order.indexOf(b);return (ia<0?999:ia)-(ib<0?999:ib)});
  const emoji=x=>x.foodEmoji||'🍴';
  const mapUrl=x=>`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.name+' '+(x.address||''))}`;
  const cardHtml=x=>`<article class="restaurant-card"><div class="restaurant-visual photo-visual">${freePhoto(restaurantPhoto(x),x.name+'料理照片','card-photo')}<span class="visual-brand">${esc(x.name)}</span></div><div class="restaurant-body"><div class="restaurant-title-row"><div><h4>${esc(x.name)}</h4><span class="tag">${esc(x.foodGroup)}</span></div></div><p class="restaurant-food">${esc(x.mainFood||x.note||'餐點資訊請參考官方菜單')}</p><p class="muted">${esc(x.area||'')}｜${esc(x.walk||'')}</p><p class="muted">${esc(x.address||'')}</p><div class="restaurant-actions">${x.source?btn(x.source,x.sourceLabel||'官方店家資訊'):''}${x.menuSource?btn(x.menuSource,'官方菜單／餐點'):''}${btn(mapUrl(x),'Google Maps 導航')}${btn(x.mapsPhotos||mapUrl(x),'Google Maps 店家照片')}</div><p class="source-note">${esc(x.officialPhotoStatus||'圖片來源：官方資訊頁；Google Maps 僅提供照片瀏覽連結。')}</p></div></article>`;
  h=card(`${esc(region?.name||'餐廳推薦')}`,`<div class="region-index">${(D.diningRegions||[]).map(r=>`<button data-region="${esc(r.id)}" class="${r.id===diningRegion?'selected':''}">${r.emoji} ${esc(r.name)}</button>`).join('')}</div><button class="back-region" id="backRegions">← 所有地區</button><p class="muted">${esc(region?.description||'依料理種類排列')}</p>${groups.map(g=>`<section class="food-group"><h3>${esc(g)}</h3><div class="restaurant-grid">${rows.filter(x=>(x.foodGroup||'其他餐飲')===g).map(cardHtml).join('')}</div></section>`).join('')}`);
 }
}
if(page==='travel')h=card('行李清單',`<p class="muted">出發前逐項確認；勾選狀態會保存在目前裝置的瀏覽器中。</p><div class="packing-list">${D.packing.map((x,i)=>`<label class="check-item"><input type="checkbox" data-pack="${i}" ${localStorage.getItem('tn-pack-'+i)==='1'?'checked':''}> ${esc(x)}</label>`).join('')}</div>`);
if(page==='emergency'){
 const E=D.emergency;
 const link=(url,label)=>btn(url,label||'官方資訊');
 const listLinks=arr=>arr.map(x=>`<a class="emergency-link" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.name)} ↗</a>`).join('');
 const benefitTable=rows=>`<div class="benefit-list">${rows.map(r=>`<div><span>${esc(r[0])}</span><strong>${esc(r[1])}</strong></div>`).join('')}</div>`;
 const modules=[['snow','❄️','暴雪交通','JR → 巴士 → 地鐵 → 計程車'],['indoor','🕹️','室內親子備案','水族館・博物館・遊戲中心'],['taxi','🚕','札幌／機場計程車','業者・費率・搭車前提醒'],['insurance','🛡️','家庭旅遊平安險','成人計畫二・兒童計畫六'],['contacts','☎️','緊急聯絡資訊','日本緊急電話・保險客服']];
 const moduleNav=`<div class="emergency-module-nav">${modules.map(m=>`<button data-emodule="${m[0]}" class="${emergencyModule===m[0]?'selected':''}"><span>${m[1]}</span>${m[2]}</button>`).join('')}</div>`;
 if(!emergencyModule){
   h=card('❄️ 旅行應變中心',`<p class="muted">${esc(E.intro)}</p><p class="muted">選擇需要查閱的應變模組：</p>${moduleNav}<div class="emergency-index-grid">${modules.map(m=>`<button class="emergency-index-card" data-emodule="${m[0]}"><span class="index-icon">${m[1]}</span><strong>${m[2]}</strong><small>${m[3]}</small><b>查看內容 →</b></button>`).join('')}</div>`);
 }else{
   const back=`<div class="emergency-detail-head"><button class="back-module" id="backEmergency">← 應變中心</button>${moduleNav}</div>`;
   if(emergencyModule==='snow'){
     const flowIcons=['🌨️','🚆','🚌','🚇','🚕'];
     const flowNames=['確認整體交通','確認 JR','確認機場巴士','確認地下鐵','最後評估計程車'];
     const flow=`<div class="snow-flow" aria-label="暴雪交通確認順序">${flowNames.map((n,i)=>`<div class="snow-flow-step"><span>${flowIcons[i]}</span><strong>${n}</strong></div>${i<flowNames.length-1?'<div class="flow-arrow" aria-hidden="true">→</div>':''}`).join('')}</div>`;
     h=card('❄️ 暴雪交通應變',`${back}${flow}<div class="notice-box compact-warning">⚠️ JR 停駛不代表巴士一定有車；高速公路封閉時，機場巴士也可能停駛。</div><h3>交通公司官方查詢</h3><div class="emergency-links">${listLinks(E.officialLinks)}</div>`,'snow');
   }else if(emergencyModule==='indoor'){
     h=card('🕹️ 室內親子備案',`${back}<p class="muted">依所在區域選擇就近地點，新增室內遊戲中心與親子遊戲設施。</p><div class="indoor-grid">${E.indoor.map(x=>`<article class="indoor-card"><div class="indoor-top"><span>📍 ${esc(x.area)}</span><b>${esc(x.type)}</b></div><h3>${esc(x.name)}</h3><p>${esc(x.note)}</p>${link(x.url,'官方網站')}${btn(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.name+' '+x.area)}`,'Google Maps 導航')}</article>`).join('')}</div>`,'indoor');
   }else if(emergencyModule==='taxi'){
     h=card('🚕 札幌／新千歲機場計程車資訊',`${back}<p class="muted">計程車是備選交通，不是暴雪時的保證替代方案。</p><div class="taxi-grid">${E.taxi.map(x=>`<article class="taxi-card"><h3>${esc(x.name)}</h3><div class="taxi-phone">☎ ${esc(x.phone)}</div><p><small>服務／預約</small>${esc(x.hours)}</p><p><small>特色與注意事項</small>${esc(x.features)}</p>${x.winterFare?`<p><small>費率提醒</small>${esc(x.winterFare)}</p>`:''}${link(x.url,x.label)}</article>`).join('')}</div><h3>叫車 App</h3><div class="emergency-links">${E.taxiApps.map(x=>`<a class="emergency-link" href="${esc(x.url)}" target="_blank" rel="noopener"><b>${esc(x.name)}</b><br>${esc(x.detail)} ↗</a>`).join('')}</div><h3>搭車前快速確認</h3><div class="taxi-warning-grid">${E.taxiWarnings.map(x=>`<div class="taxi-warning"><span>${esc(x[0])}</span><div><strong>${esc(x[1])}</strong><p>${esc(x[2])}</p></div></div>`).join('')}</div><div class="notice-box">新千歲機場至札幌站正常路況約 60 分鐘，車資約 ¥10,000–13,000，另計高速公路費；暴雪時車程及費用可能大幅改變。</div>`,'taxi');
   }else if(emergencyModule==='insurance'){
     h=card('🛡️ 家庭旅遊平安險',`${back}<div class="insurance-summary"><strong>${esc(E.insurance.company)}</strong><div class="insurance-pills"><span>${esc(E.insurance.adults)}</span><span>${esc(E.insurance.child)}</span><span>${esc(E.insurance.days)}</span></div><div class="premium">家庭保費參考：${esc(E.insurance.premium)}</div><p class="muted">實際承保內容及保費以正式投保證明、保單條款為準。</p></div><h3>成人｜計畫二（每人）</h3>${benefitTable(E.insurance.adultBenefits)}<h3>兒童｜計畫六（童遊）</h3>${benefitTable(E.insurance.childBenefits)}<h3>不同事故應準備的資料</h3><div class="claim-doc-grid">${E.insurance.claims.map(x=>`<article class="claim-doc-card"><strong>${esc(x[0])}</strong><p>${esc(x[1])}</p></article>`).join('')}</div><h3>理賠注意事項</h3>${E.insurance.notes.map(x=>`<p class="notice-line">• ${esc(x)}</p>`).join('')}<div class="contact-highlight"><small>南山產物理賠／救援查詢</small><strong>${esc(E.insurance.claimPhone)}</strong><small>一般客服 ${esc(E.insurance.servicePhone)}</small>${link(E.insurance.official,'南山產物官方網站')}</div>`,'insurance');
   }else{
     h=card('☎️ 緊急聯絡資訊',`${back}<div class="contact-grid">${E.emergencyContacts.map(x=>`<div><span>${esc(x.name)}</span><strong>${esc(x.number)}</strong></div>`).join('')}</div><p class="muted">飯店電話、航空公司訂位代號、保單號碼及被保險人個資請自行保存在私人資料，不要加入公開 GitHub 網站。</p>`,'contacts');
   }
 }
}
$('#content').innerHTML=h;

// Delegate region navigation after content is rendered. Binding before innerHTML
// replacement caused the region cards to look clickable but do nothing.
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='已複製'}catch(e){b.textContent='請手動複製'}});
document.querySelectorAll('[data-pack]').forEach(b=>b.onchange=()=>localStorage.setItem('tn-pack-'+b.dataset.pack,b.checked?'1':'0'));
}
// Use stable delegated handlers so module tabs remain clickable after every re-render.
document.addEventListener('click',e=>{
 const regionButton=e.target.closest('#content [data-region]');
 if(regionButton){e.preventDefault();diningRegion=regionButton.dataset.region;render();return;}
 const emergencyButton=e.target.closest('#content button[data-emodule]');
 if(emergencyButton){e.preventDefault();emergencyModule=emergencyButton.dataset.emodule;render();return;}
 if(e.target.closest('#content #backEmergency')){e.preventDefault();emergencyModule=null;render();return;}
 if(e.target.closest('#content #backRegions')){e.preventDefault();diningRegion=null;render();return;}
});
document.addEventListener('click',e=>{const home=e.target.closest('button[data-homepage]');if(home){page=home.dataset.homepage;diningRegion=null;emergencyModule=null;document.querySelectorAll('#nav button').forEach(x=>x.classList.toggle('active',x.dataset.page===page));render();window.scrollTo({top:0,behavior:'smooth'});return;}});
$('#nav').addEventListener('click',e=>{const b=e.target.closest('button[data-page]');if(!b)return;const p=b.dataset.page;page=p;if(page!=='dining')diningRegion=null;if(page!=='emergency')emergencyModule=null;document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('active',x===b));render()});
$('#search').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();if(!q){render();return}const rows=[...D.days,...D.hotels,...D.attractions,...D.dining];const hits=rows.filter(x=>JSON.stringify(x).toLowerCase().includes(q));$('#content').innerHTML=card('搜尋結果',hits.map(x=>`<div class="item"><strong>${esc(x.title||x.name||x.date)}</strong><div class="muted">${esc(x.detail||x.note||x.area||'')}</div></div>`).join('')||'沒有符合的資料')});
$('#checkUpdate').onclick=async()=>{try{const n=await(await fetch('./data.json?v='+Date.now(),{cache:'no-store'})).json();alert(n.version===D.version?'目前已是最新版':'網站有新版，請重新整理')}catch(e){alert('目前無法檢查更新')}};
init().catch(()=>$('#content').textContent='載入失敗，請重新整理');
