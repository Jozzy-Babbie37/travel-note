from pathlib import Path
import json,re
p=Path('/mnt/data/travel25')
# index remove standalone transport nav
f=p/'index.html'; s=f.read_text(encoding='utf-8'); s=s.replace('<button data-page="transport">交通指南</button>',''); f.write_text(s,encoding='utf-8')
# data bump version
D=json.loads((p/'data.json').read_text(encoding='utf-8')); D['version']='2.6'; D['updated']='景點活動圖示・每日行程整合交通資訊'
(p/'data.json').write_text(json.dumps(D,ensure_ascii=False,indent=2),encoding='utf-8')
# app changes
f=p/'app.js'; s=f.read_text(encoding='utf-8')
s=s.replace("const tiles=[['hotels','住宿資訊','飯店位置・出口・入住資訊',PHOTO.hotel,'🏨'],['dining','餐廳推薦','先看料理照片，再挑選餐廳',PHOTO.food,'🍽️'],['attractions','景點資訊','景點特色・開放資訊・導航',PHOTO.attraction,'🏔️'],['transport','交通資訊','JR・巴士・地鐵・接駁',PHOTO.transport,'🚆'],['travel','行李清單','出發前逐項確認',PHOTO.packing,'🧳'],['emergency','旅行應變中心','暴雪・室內備案・保險',PHOTO.emergency,'🆘']];",
"const tiles=[['itinerary','行程總覽','Day 1–Day 5・每日交通整合',PHOTO.transport,'🗓️'],['hotels','住宿資訊','飯店位置・出口・入住資訊',PHOTO.hotel,'🏨'],['dining','餐廳推薦','先看料理照片，再挑選餐廳',PHOTO.food,'🍽️'],['attractions','景點資訊','景點特色・活動・導航',PHOTO.attraction,'🏔️'],['travel','行李清單','出發前逐項確認',PHOTO.packing,'🧳'],['emergency','旅行應變中心','暴雪・室內備案・保險',PHOTO.emergency,'🆘']];")
old="if(page==='itinerary')h=D.days.map(d=>card(`${d.date}｜${d.title}`,d.events.map(e=>`<div class=\"item\"><span class=\"tag\">${esc(e.time)}</span><strong>${esc(e.title)}</strong><div class=\"muted\">${esc(e.detail)}</div></div>`).join(''))).join('');"
new="""if(page==='itinerary'){
 const transportByDay={
  'Day 1':[{icon:'✈️',name:'抵達新千歲機場',detail:'依航班抵達航廈；Air Terminal Hotel 位於新千歲機場國內線航廈內。'}],
  'Day 2':[D.transport[0],D.transport[1]],
  'Day 3':[D.transport[2],D.transport[3]],
  'Day 4':[D.transport[0],D.transport[4]],
  'Day 5':[D.transport[5],D.transport[4]]
 };
 const transportIcon=n=>/JR|京急/.test(n)?'🚆':/地鐵/.test(n)?'🚇':/巴士|接駁/.test(n)?'🚌':'🚕';
 h=D.days.map(d=>{const ts=transportByDay[d.date]||[];let extra='';
  if(d.date==='Day 3')extra=`<div class=\"day-transport-extra\"><strong>🕒 瀧野公園巴士時刻表</strong><p>${esc(D.timetables.takinoOutbound.validity)}｜週末／假日班次</p><h4>去程｜真駒內站 2 號乘車處</h4>${timetableRows(D.timetables.takinoOutbound.weekend)}<p class=\"muted\">${esc(D.timetables.takinoOutbound.note)}</p><h4>回程｜公園東口發車，中央口約 +1 分鐘</h4>${timetableRows(D.timetables.takinoReturn.weekend)}<p class=\"muted\">${esc(D.timetables.takinoReturn.note)}</p>${btn(D.timetables.takinoOfficial,'公園官方時刻表')} ${btn(D.timetables.takinoNavitime,'中央巴士時刻表')}</div>`;
  if(d.date==='Day 5')extra=`<div class=\"day-transport-extra\"><strong>🚌 美居飯店免費機場接駁</strong><p>不可預約、可能滿座；請查看官方班表與乘車處，並保留京急線備案。</p>${btn(D.timetables.mercureShuttle,'飯店官方接駁時刻表')} ${btn(D.timetables.mercureAccess,'飯店交通資訊')}</div>`;
  return card(`${d.date}｜${d.title}`,`${d.events.map(e=>`<div class=\"item\"><span class=\"tag\">${esc(e.time)}</span><strong>${esc(e.title)}</strong><div class=\"muted\">${esc(e.detail)}</div></div>`).join('')}<section class=\"day-transport\"><h3>🚉 今日交通資訊</h3>${ts.map(t=>`<div class=\"day-transport-row\"><span class=\"day-transport-icon\">${t.icon||transportIcon(t.name)}</span><div><strong>${esc(t.name)}</strong><p>${esc(t.detail)}</p></div></div>`).join('')}${extra}</section>`);
 }).join('');
}"""
if old not in s: print('itinerary old not found')
s=s.replace(old,new)
# Replace attraction rendering block between marker and dining
start=s.index("if(page==='attractions')h=")
end=s.index("if(page==='dining')",start)
newblock="""if(page==='attractions')h=card('景點資訊｜活動、票價與親子體驗',`<p class=\"muted\">用圖示快速辨識活動類型、費用及是否適合親子；活動標示以官方資料為準。</p><div class=\"activity-legend\"><span>👨‍👩‍👧 適合親子</span><span>🆓 免費／門票內</span><span>💴 額外付費</span><span>🧒 年齡／身高限制</span><span>🕒 固定時段</span></div><div class=\"attraction-grid\">${D.attractions.map(x=>{const icons={science:'🔬',aoao:'🐧',takino:'❄️',aqua:'🐬',shiroi:'🍫'};const tones={science:'blue',aoao:'aqua',takino:'snow',aqua:'ocean',shiroi:'cream'};const familyText=x.family||x.note||'';const activityIcon=x.id==='science'?'🧪':x.id==='aoao'?'🐧':x.id==='takino'?'❄️':x.id==='aqua'?'🐬':'🍪';const activities=familyText.split(/[；。]/).map(t=>t.trim()).filter(Boolean);return `<article class=\"attraction-card tone-${tones[x.id]||'green'}\"><div class=\"attraction-banner photo-attraction-banner\" style=\"background-image:linear-gradient(90deg,rgba(29,39,31,.78),rgba(29,39,31,.12)),url('${attractionPhoto(x)}')\"><span class=\"attraction-icon\">${icons[x.id]||'📍'}</span><div><span class=\"attraction-area\">${esc(x.area)}</span><h3>${esc(x.name)}</h3><span class=\"tag\">${esc(x.type)}</span></div></div><div class=\"attraction-content\"><div class=\"attraction-highlight\"><small>景點特色</small><p>${esc(x.note||'')}</p></div><div class=\"attraction-facts\"><div><small>🕒 開放時間</small><strong>${esc(x.hours||'請查看官方當日資訊')}</strong></div><div><small>🎟️ 入場票價</small><strong>${esc(x.price||'請查看官方票價頁')}</strong></div></div><section class=\"activity-list\"><h4>🎯 親子活動與體驗</h4>${activities.map((a,i)=>`<div class=\"activity-row\"><span class=\"activity-type-icon\">${activityIcon}</span><div class=\"activity-copy\"><strong>${esc(a)}</strong><div class=\"activity-tags\"><span>👨‍👩‍👧 親子參考</span><span>🛈 詳細費用／時段見官方活動頁</span></div></div></div>`).join('')||'<p class=\"muted\">目前沒有可確認的活動明細。</p>'}</section>${x.weeklyHours?.days?`<div class=\"attraction-hours\"><small>${esc(x.weeklyHours.label||'每週開放時間')}</small><div class=\"hours-pills\">${x.weeklyHours.days.map(r=>`<span><b>${esc(r[0])}</b>${esc(r[1])}</span>`).join('')}</div></div>`:''}<div class=\"attraction-address\"><small>📍 地址</small>${esc(x.address||'')}</div><div class=\"attraction-actions\">${btn(mapLink(x),'Google Maps 導航')}${x.hoursSource?btn(x.hoursSource,'官方資訊'):''}<button class=\"copy-btn\" data-copy=\"${esc(x.address||'')}\">複製地址</button></div></div></article>`}).join('')}</div>`);
"""
s=s[:start]+newblock+s[end:]
# remove transport page block
start=s.find("if(page==='transport')h=")
if start!=-1:
 end=s.find("if(page==='travel')",start)
 s=s[:start]+s[end:]
# search no separate transport
s=s.replace("...D.attractions,...D.dining,...D.transport", "...D.attractions,...D.dining")
f.write_text(s,encoding='utf-8')
# sw cache bump
f=p/'sw.js'; s=f.read_text(); s=s.replace('travel-note-v2-5','travel-note-v2-6'); f.write_text(s)
