import {sites,roles,districts,types,risk,routes,routePoints} from './model.mjs'

const $=s=>document.querySelector(s)
const modal=$('dialog')
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=(name,size=18)=>`<svg class="icon" width="${size}" height="${size}" aria-hidden="true"><use href="/icons.svg#${name}"/></svg>`
const button=(act,ico,label='',cls='btn',title=label)=>`<button class="${cls}" data-act="${act}" aria-label="${esc(title)}" title="${esc(title)}">${ico?icon(ico):''}${label}</button>`
const opts=(entries,val)=>entries.map(([v,l])=>`<option value="${v}" ${String(v)===String(val)?'selected':''}>${esc(l)}</option>`).join('')
const options=(items,val)=>opts(items.map(v=>[v,v]),val)
const locations=id=>opts(sites.map(s=>[s.id,s.name]),id)
const problems=type=>opts(Object.keys(types).map(t=>[t,types[t][0]]),type)
const time=t=>new Date(t).toLocaleTimeString('en-GB',{timeZone:'Europe/Sofia'})
const date=t=>new Date(t).toLocaleDateString('en-GB',{timeZone:'Europe/Sofia',month:'short',day:'numeric'})
const ago=t=>{const m=Math.floor((Date.now()-t)/60000);return m<1?'Just now':m<60?m+' min ago':m<1440?Math.floor(m/60)+' hr ago':date(t)}
const num=n=>n.toLocaleString('en-US')
const tile=(i,tone)=>`<span class="tile ${tone}">${icon(i,23)}</span>`
const badge=(txt,tone=txt)=>`<span class="badge ${tone}">${txt}</span>`
const empty=txt=>`<div class="empty">${txt}</div>`
const submit=txt=>`<button class="btn primary" type="submit">${txt}</button>`
const section=(title,body)=>`<section class="panel box"><h2>${title}</h2>${body}</section>`
const rows=items=>items.map(([a,b])=>`<div class="row"><span>${a}</span><strong>${b}</strong></div>`).join('')
const stat=(a,b)=>`<div><small>${a}</small><strong>${b}</strong></div>`
const status={OPEN:'Open',IN_PROGRESS:'In progress',RESOLVED:'Resolved'}
const titles={map:['Live map','map'],incidents:['Incidents','triangle-alert'],sensors:['Sensors','radio'],analytics:['Analytics','chart-no-axes-combined'],system:['System','server']}
let data,page='map',active,toastTimer,queue='Active',sensorFilter='All districts',systemTab='Architecture'
const homeCenter=[500,320]
let filter={district:'',type:'',hour:''},layer='Risk zones',route=null,center=homeCenter,zoom=1
const pref=k=>localStorage.getItem('steps.'+k)==='1'
const setPref=(k,v)=>localStorage.setItem('steps.'+k,v?'1':'0')
const admin=()=>data.user?.role==='Administrator'
const operator=()=>admin()||data.user?.role==='Operator'
const analyst=()=>admin()||data.user?.role==='Analyst'
const pages=()=>Object.keys(titles).filter(k=>k==='map'||k==='incidents'||(admin()||analyst()&&k==='analytics'||operator()&&k==='sensors'))
const online=s=>Date.now()-s.reportedAt<65000
const isLive=()=>Date.now()-data.lastBatch<65000

function toast(text) {
  $('#toast').textContent=text
  $('#toast').className='show'
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>$('#toast').className='',3500)
}

async function api(url,body,method=body?'POST':'GET') {
  const response=await fetch(url,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  const result=await response.json()
  if(!response.ok) throw Error(result.error||'Request failed')
    
  return result
}

function show(title,body) {
  modal.innerHTML=`<div class="modalTitle"><h2>${title}</h2>${button('close','x','','plain','Close')}</div>${body}<div class="error" role="alert"></div>`
  if(!modal.open) modal.showModal()
  modal.scrollTop=0
}

function error(e) {
  if(modal.open) $('.error').textContent=e.message
  else toast(e.message)
}

function speak(message) {
  if(pref('voice')&&window.speechSynthesis) {
    speechSynthesis.cancel()
    speechSynthesis.speak(new SpeechSynthesisUtterance(message))
  }
}

function header() {
  const u=data.user
  $('header').innerHTML=`<div class="wrap bar">
    <button class="brand" data-act="go:map"><img src="mark.svg" alt="" width="38">SafeSteps</button>
    <nav>${pages().map(k=>button('go:'+k,titles[k][1],titles[k][0],page===k?'current':'')).join('')}</nav>
    <div class="account">
      ${button('alerts','bell','','plain bell'+(active.length?' dot':''),'Notifications')}
      <button class="person" data-act="profile"><span class="avatar">${u?esc(u.name.split(/ +/).slice(0,2).map(s=>s[0]).join('').toUpperCase()):icon('user-round')}</span>
      <span>${u?esc(u.name):'Guest'}<small>${u?u.role:'Sign in'}</small></span>${icon('chevron-down',16)}</button>
    </div></div>`
}

function spark(values,tone) {
  const pts=values.map((y,i)=>[i*108/(values.length-1),38-y])
  let path='M'+pts[0]
  pts.slice(1).forEach(([x,y],i)=>{const [a,b]=pts[i];path+=' C'+(a+3)+','+b+' '+(x-3)+','+y+' '+x+','+y})

  return `<svg class="spark ${tone}" viewBox="0 0 110 42" aria-hidden="true"><defs><linearGradient id="${tone}" x2="0" y2="100%"><stop stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="${path} V42 H0Z" fill="url(#${tone})"/><path d="${path}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`
}

function metrics() {
  const live=data.sensors.filter(online)
  const safe=data.zones.filter(z=>z.risk==='Safe').length
  const avg=live.length?(live.reduce((sum,s)=>sum+s.surfaceTemperature,0)/live.length).toFixed(1):'–'
  const stats=[
    ['radio','blue','Online sensors',live.length,[7,12,10,19,17,25,20,19,28,24,30,31,34]],
    ['shield-check','green','Safe zones',safe+'<em> / '+sites.length+'</em>',[11,14,12,21,18,26,27,21,25,24,31,29,34]],
    ['triangle-alert','orange','Active incidents',active.length,[9,15,12,23,19,18,12,25,21,32,28,25,30]],
    ['thermometer','purple','Avg. surface temp',avg+'<em class="degree"> °C</em>',[10,12,21,25,18,20,13,16,24,29,25,32,34]]
  ]
  return stats.map(([ico,tone,name,value,vs])=>`<div class="panel metric">${tile(ico,tone)}${stat(name,value)}${spark(vs,tone)}</div>`).join('')
}

function incidentRow(i,details=false) {
  const [name,ico]=types[i.type],tone=risk(i.score),s=sites[i.site]

  return `<button class="item" data-act="incident:${i.id}">
    ${tile(ico,tone)}<span class="itemText"><b>${name}</b><span>${s.name}</span>${details?'':'<small>'+icon('clock-3',13)+ago(i.at)+'</small>'}</span>
    ${details?`<span class="extra">${s.district}</span><span class="extra">${ago(i.at)}</span><span class="status">${status[i.status]}</span>`:''}
    ${badge(details?i.priority[0]+i.priority.slice(1).toLowerCase():tone,tone)}
    ${details?icon('chevron-right',16):''}</button>`
}

function feed() {
  return `<div class="panelTitle"><h2>Recent incidents</h2><button class="link" data-act="go:incidents">View all ${icon('arrow-right',16)}</button></div><div class="recent">${active.slice(0,5).map(i=>incidentRow(i)).join('')||empty('No active incidents')}</div>`
}

function mapView() {
  return `<div class="metrics">${metrics()}</div><div class="overview">
    <section class="panel map" aria-label="Central Sofia street map">
      <div class="world"><img class="city" src="/sofia.svg" draggable="false" alt=""><svg class="track" viewBox="0 0 1000 600"></svg><div class="pins"></div></div>
      <div class="mapTop"><div class="search">${icon('search')}<input type="search" placeholder="Search locations..." aria-label="Search locations" autocomplete="off"><div class="results" hidden></div></div>
      ${button('filters','sliders-horizontal','Filters','btn filters')}</div>
      ${button('layers','layers','','btn layers','Map layers')}
      <div class="zoom">${button('plus','plus','','btn','Zoom in')}${button('minus','minus','','btn','Zoom out')}${button('home','locate-fixed','','btn','Recenter map')}</div>
      <div class="legend"></div>
      <small class="credit">Simulated data · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a></small>
    </section>
    <section class="panel feed">${feed()}</section></div>`
}

function place() {
  const m=$('.map')
  if(!m)return
  const w=m.clientWidth,h=m.clientHeight
  const scale=Math.max(w/1500,h/1050,Math.min(w/930,h/565)*zoom)
  const clamp=(n,limit)=>Math.max(-limit,Math.min(n,limit))
  const left=w/2-500*scale+clamp((500-center[0])*scale,Math.max(0,750*scale-w/2))
  const top=h/2-300*scale+clamp((300-center[1])*scale,Math.max(0,525*scale-h/2))
  $('.world').style.cssText=`width:${1000*scale}px;height:${600*scale}px;left:${left}px;top:${top}px`
}

const observer=new ResizeObserver(place)

function matches(z) {
  if(filter.district && z.district!==filter.district)return false
  if(!filter.type&&!filter.hour)return true

  return active.some(i=>i.site===z.id&&(!filter.type||i.type===filter.type)&&(!filter.hour||+time(i.at).slice(0,2)===+filter.hour))
}

function drawMap() {
  if(!$('.map'))return
  const zs=data.zones.filter(matches), filtered=Object.values(filter).some(Boolean)
  $('.filters').classList.toggle('selected',filtered)

  const journey=route?.path
  const focused=$('.pin.highlight')?.dataset.act
  const pins=zs.map(z=>{
    const report=active.find(i=>i.id===z.incident)
    const sensor=layer==='Sensors'
    const tone=sensor?'blue':layer==='Forecast'?risk(z.forecast):z.risk
    const symbol=sensor?'radio':tone==='Safe'?'check':report?types[report.type][1]:'triangle-alert'
    const title=esc(z.name+' · '+(sensor?'Sensors':tone+(report?' · '+types[report.type][0]:'')))
    return `<button data-act="zone:${z.id}" title="${title}" aria-label="${title}" class="pin ${tone} ${journey&&!journey.includes(z.id)?'dim':''}" style="left:${z.x/10}%;top:${z.y/6}%">${icon(symbol,tone==='Safe'?16:19)}</button>`
  }).join('')
  $('.pins').innerHTML=pins+'<span class="here" title="Simulated position"></span>'

  if(focused)document.querySelector('.pin[data-act="'+focused+'"]')?.classList.add('highlight')

  const p=journey&&routePoints(journey).join(' ')
  $('.track').innerHTML=p?`<polyline points="${p}" stroke="white" stroke-width="11"/><polyline points="${p}" stroke="#2864f5" stroke-width="6"/>`:''
  $('.legend').innerHTML=route?`<button data-act="plan">${icon('route')} ${route.minutes} min · ${(route.meters/1000).toFixed(1)} km</button>${button('clearRoute','x','','plain','Clear route')}`:
    filtered?`<button data-act="resetFilter">${zs.length} zones · Clear filters ${icon('x',15)}</button>`:
    layer!=='Risk zones'?`<button data-act="layers">${icon('layers',16)}${layer==='Sensors'?'Sensor clusters':'1-hour forecast'}</button>`:
    '<span class="High">High risk</span><span class="Moderate">Moderate</span><span class="Safe">Safe</span>'
  place()
}

function liveText() {
  return `<span class="live ${isLive()?'':'offline'}">${isLive()?'Live':'Paused'}</span>`
}

function render() {
  if(!pages().includes(page))page='map'

  header()
  const home=page==='map'
  const title={map:'Safety overview',incidents:'Incidents',sensors:'Sensor network',analytics:'Analytics',system:'System'}
  const actions=home?button('plan','route','Plan route')+button('report','plus','Report issue','btn primary'):
    page==='incidents'?(operator()?button('patrol','route','Inspection route'):'')+button('report','plus','Report issue','btn primary'):
    page==='sensors'&&admin()?button('enroll','plus','Add sensor','btn primary'):''
  observer.disconnect()
  $('main').innerHTML=`<div class="wrap"><div class="heading"><div><div class="title"><h1>${title[page]}</h1>${liveText()}</div>
    <div class="sub">${icon('map-pin',15)} Sofia, Bulgaria <i></i><span id="updated">Updated ${time(data.lastBatch)}</span></div></div>
    <div class="actions">${actions}</div></div>
    ${({map:mapView,incidents:queueView,sensors:sensorsView,analytics:analyticsView,system:systemView})[page]()}</div>`
  if(home){observer.observe($('.map'));drawMap()}
}

function tabs(name,values,selected) {
  return `<div class="tabs">${values.map(v=>button(name+':'+v,'',v,v===selected?'selected':'')).join('')}</div>`
}

function queueView() {
  const list=data.incidents.filter(i=>queue==='Active'?i.status!=='RESOLVED':queue==='Mine'?i.mine:status[i.status]===queue)
    .sort((a,b)=>queue==='Resolved'?b.resolved-a.resolved:b.score-a.score)

  return `<section class="panel box"><div class="panelTitle"><h2>${operator()?'Maintenance queue':'Incident list'} · ${list.length}</h2><small>${queue==='Resolved'?'Recently resolved':'Highest priority first'}</small></div>
    ${tabs('queue',['Active','Open','In progress','Resolved',...(data.user?['Mine']:[])],queue)}
    ${list.map(i=>incidentRow(i,true)).join('')||empty('No matching incidents')}</section>`
}

const sensorName=s=>'SS-'+String(s.number).padStart(3,'0')

function sensorsView() {
  const list=data.sensors.filter(s=>sensorFilter==='All districts'||sites[s.site].district===sensorFilter)

  return `<section class="panel box"><div class="panelTitle"><h2>${list.filter(online).length} online · ${list.length} devices</h2>
    <select aria-label="Sensor district" id="sensorFilter">${options(['All districts',...districts],sensorFilter)}</select></div>
    <div class="scroll"><table><thead><tr><th>Sensor</th><th>Location</th><th>Surface temp</th><th>Humidity</th><th>Slipperiness</th><th>Last reading</th></tr></thead>
    <tbody>${list.map(s=>`<tr><td><button class="link" data-act="sensor:${s.id}">${sensorName(s)}</button></td><td>${sites[s.site].name}</td><td>${s.surfaceTemperature??'–'} °C</td><td>${s.humidity??'–'}%</td><td>${s.slipperiness??'–'} / 100</td><td>${online(s)?time(s.reportedAt):'Waiting'}</td></tr>`).join('')}</tbody></table></div></section>`
}

function bars(values,tone) {
  const max=Math.max(1,...values.map(v=>v[1]))
  return values.map(([label,value])=>`<div class="barRow"><span>${label}</span><div><i class="${tone}" style="width:${100*value/max}%"></i></div><b>${value}</b></div>`).join('')
}

function analyticsView() {
  const all=data.incidents,done=all.filter(i=>i.resolved)
  const minutes=Math.round(done.reduce((sum,i)=>sum+i.resolved-i.at,0)/60000/(done.length||1))
  const hot=data.zones.slice().sort((a,b)=>b.score-a.score).slice(0,5)

  return `<div class="grid">
  ${section('Maintenance performance',`<div class="stats">${stat('Resolved',done.length+' / '+all.length)}${stat('Avg. time to resolve',minutes+' min')}${stat('Readings',num(data.samples))}</div>
    <h3>Reports by district</h3>${bars(districts.map(d=>[d,all.filter(i=>sites[i.site].district===d).length]),'blue')}`)}
  ${section('Highest risk areas',hot.map(z=>`<button class="row wide" data-act="focus:${z.id}"><span>${icon('map-pin',15)} ${z.name}</span>${badge(z.score+' / 100',z.risk)}</button>`).join('')+'<h3>Projected risk in one hour</h3>'+bars(hot.map(z=>[z.name,z.forecast]),'orange'))}
  ${section('Pedestrian load · simulated',bars(['06:00','09:00','12:00','15:00','18:00','21:00'].map((l,i)=>[l,[230,920,730,670,1060,380][i]]),'purple')+'<p>Illustrative pedestrian counts near monitored walkways.</p>')}
  ${section('Report volume',bars(Object.entries(types).map(([k,[name]])=>[name,all.filter(i=>i.type===k).length]),'green'))}
  </div>`
}

function systemView() {
  const nav=tabs('system',['Architecture','Users','AI settings','Logs','Public API'],systemTab)

  const components=[
    ['radio','IoT gateway',`${data.sensors.length} sensors · Temperature, humidity and slipperiness every 30 seconds`],
    ['network','API gateway','Routing and session checks · Load balancing and Redis rate limits simulated'],
    ['database','Core services','User service · PostgreSQL / Sensor & filed problem services · TimescaleDB / Photos · SeaweedFS'],
    ['activity','Event stream','Outbox → Kafka → Map, AI and analytics consumers'],
    ['sparkles','AI module','Incident assessment, route severity, route optimization and seasonal training'],
    ['map','Interactive map','PostGIS · Live event distribution to the web and mobile views'],
    ['list-checks','Incident service','Prioritized tasks, inspections and maintenance status'],
    ['chart-no-axes-combined','Data analysis','Warehouse aggregates · Six-hour snapshots'],
    ['watch','Notifications','In-app, voice and smartwatch preview'],
    ['monitor-smartphone','Clients','Responsive web, iOS and Android concept · Third-party API'],
    ['server','Monitoring','Alloy → Loki → Grafana']
  ]

  if(systemTab==='Architecture')return nav+`<div class="grid">
    ${section('Data flow',components.map(([ico,name,desc])=>`<div class="component">${tile(ico,'blue')}<div><b>${name}</b><p>${desc}</p></div></div>`).join(''))}
    <div>${section('Demo runtime',rows([['Application','Node.js'],['Gateway',isLive()?'Streaming':'Paused'],['Readings',num(data.samples)],['Last batch',time(data.lastBatch)],['Archive snapshots',data.archive.length]])+
    '<p>Two containers simulate the architecture. Storage, message delivery and logs run in memory. Scores and routes use local rules. External providers and training are illustrative.</p>'+button('reset','refresh-cw','Reset simulation'))}
    ${section('Latest events',logsView(5))}</div></div>`

  if(systemTab==='Users')return nav+section('Users and access',data.users.map(u=>`<div class="row"><b>${esc(u.name)}</b>${u.demo?'<span>Demo · '+u.role+'</span>':'<select aria-label="Role" data-role="'+u.id+'">'+options(roles,u.role)+'</select>'}</div>`).join('')+'<p>Demo roles are fixed. Register a new account to test role changes.</p>')

  if(systemTab==='AI settings')return nav+section('District priority weights',`<form id="weights"><p>Urgency and incident probability determine priority. District multipliers adjust the score for local conditions. Saving recalculates active reports.</p>
    ${districts.map(d=>`<label class="row">${d}<input name="${d}" type="number" step=".05" min=".5" max="1.5" value="${data.weights[d]}" required></label>`).join('')}
    <p>Assessment uses simulated sensor and report evidence. Seasonal model training is represented in the architecture only.</p>${submit('Save weights')}</form>`)

  if(systemTab==='Logs')return nav+section('System logs',logsView(60))

  const coords=`?lat=${sites[8].latitude}&lon=${sites[8].longitude}`
  const destination=`&destLat=${sites[5].latitude}&destLon=${sites[5].longitude}`

  return nav+section('Public API','<p>Open an example to inspect its JSON response. Each query starts at Serdika Station.</p>'+['current-walking-routes-state'+coords+'&radius=1000','hazards-notifications'+coords,'risk-forecast'+coords,'alternative-routes'+coords+destination].map(endpoint=>`<a class="row" target="_blank" rel="noopener" href="/api/v1/${endpoint}">GET /api/v1/${endpoint}${icon('external-link')}</a>`).join(''))
}

function logsView(n) {
  return data.logs.slice(0,n).map(l=>`<div class="row"><div><b>${l.source}</b><p>${l.event}</p></div><small>${time(l.at)}</small></div>`).join('')
}

function showIncident(id) {
  const i=data.incidents.find(i=>i.id===id),s=sites[i.site]

  if(!i)return modal.close()

  const next={OPEN:'Start work',IN_PROGRESS:'Resolve incident'}[i.status]

  show(types[i.type][0],`<p>${icon('map-pin',15)} ${s.name} · ${s.district}</p>
    ${i.photo?'<img class="photo" alt="Submitted report">':''}
    ${rows([['Incident #'+i.id,status[i.status]],['Observed',date(i.at)+' · '+time(i.at)],['Coordinates',i.latitude+', '+i.longitude],['Priority',badge(i.priority,risk(i.score))],['AI risk score',i.score+' / 100'],['Accident probability',i.probability+'%']])}
    <p>Simulated assessment based on hazard type, sensor readings, photo evidence and district weight.</p>
    <div class="actions">${button('focus:'+s.id,'map','Show on map')}${operator()&&next?button('advance:'+id,'check',next,'btn primary'):''}</div>`)

  if(i.photo)api('/api/photo/'+i.id).then(({src})=>{if(src&&$('.photo'))$('.photo').src=src}).catch(error)
}

function showZone(id) {
  const z=data.zones[id],s=data.sensors[id],list=active.filter(i=>i.site===id)

  show(z.name,`<p>${z.district} · ${z.latitude}, ${z.longitude}</p>
    ${rows([['Current risk',badge(z.risk)],['One-hour forecast',badge(risk(z.forecast),risk(z.forecast))],['Surface temperature',s.surfaceTemperature+' °C'],['Humidity',s.humidity+'%'],['Slipperiness',s.slipperiness+' / 100']])}
    ${data.user?button('sensor:'+s.id,'radio','Sensor '+sensorName(s),'link'):''}
    ${list.map(i=>incidentRow(i)).join('')}
    <div class="actions">${button('report:'+id,'plus','Report issue')}${button('plan:'+id,'route','Route here','btn primary')}</div>`)
}

function plan(to=route?.path.at(-1)??5) {
  const from=route?.path[0]??8

  show('Plan walking route',`<form id="plan"><label>From<select name="from">${locations(from===to?(to===8?9:8):from)}</select></label>
    <label>To<select name="to">${locations(to)}</select></label>
    <p>Routes follow the demo network. Distances are estimates. For presentation use only.</p>${submit('Compare routes')}</form><div id="choices"></div>`)
}

let plans
function compare(from,to) {
  if(from===to)throw Error('Choose two different places.')

  plans=routes(from,to,data.zones)
  const same=String(plans.recommended.path)===String(plans.shortest.path)
  $('#choices').innerHTML=Object.entries(plans).slice(0,same?1:2).map(([k,r])=>`<button class="choice" data-act="route:${k}"><b>${k==='recommended'?'Recommended':'Shortest'} · ${r.minutes} min · ${(r.meters/1000).toFixed(1)} km</b><p>${r.path.map(i=>sites[i].name).join(' → ')}</p><small>${r.hazards.length} risk zone${r.hazards.length===1?'':'s'} · Show on map →</small></button>`).join('')
}
function report(id=9) {
  if(!data.user)return login()

  const now=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16)

  show('Report an issue',`<form id="report">
    <label>Location<select name="site">${locations(id)}<option value="gps">Enter GPS coordinates</option></select></label>
    <div id="gps" hidden><label>Latitude<input name="latitude" type="number" step="any"></label><label>Longitude<input name="longitude" type="number" step="any"></label></div>
    <label>Issue type<select name="type">${problems()}</select></label>
    <label>Observed at · local time<input name="observed" type="datetime-local" value="${now}" max="${now}" required></label>
    <label>Photo (optional)<input type="file" name="photo" accept="image/png,image/jpeg,image/webp"></label>
    <small>Use a sample photo up to 1.5 MB. Other demo users can view it.</small>
    ${submit('Submit report')}</form>`)
}

function login(register=false) {
  show(register?'Create account':'Sign in',`<form id="${register?'register':'login'}"><label>Username<input name="username" minlength="3" maxlength="30" required></label><label>Password<input name="password" type="password" minlength="8" placeholder="8 or more characters" required></label>
    <small>For this demo, use fictional credentials only.</small>${submit(register?'Register':'Sign in')}</form>${button(register?'login':'register','',register?'Sign in instead':'Create account','link')}`)
}

function profile() {
  const u=data.user
  show(u?esc(u.name):'Guest',`<h3>Switch demo role</h3><div class="roles">${roles.map((r,i)=>button('demo:'+r,['user-round','wrench','chart-no-axes-combined','shield-check'][i],r,'btn '+(u?.demo&&u.role===r?'selected':''))).join('')}</div>
    <h3>Accessibility & alerts</h3>
    ${[['contrast','High contrast'],['large','Larger text'],['voice','Voice warnings'],['watch','Smartwatch preview']].map(([key,l])=>`<label class="row">${l}<input type="checkbox" data-pref="${key}" ${pref(key)?'checked':''}></label>`).join('')}
    <div class="actions">${button('privacy','shield-check','Privacy & data')}${button(u?'logout':'login',u?'log-out':'user-round',u?'Sign out':'Sign in')}${button('register','plus','Register','link')}</div>`)
}

function alerts() {
  const hazards=data.zones.filter(z=>z.score>=70)
  const warning=hazards.length?'High risk near '+hazards[0].name:'No high risk areas'

  speak(warning)
  show('Safety alerts',`${pref('watch')?'<div class="watch">'+icon('watch',24)+'<b>'+warning+'</b><small>Smartwatch preview</small></div>':''}
    <p>High-risk locations in Sofia · Simulated alerts</p>${hazards.map(z=>`<button class="row wide" data-act="zone:${z.id}">${z.name}${badge(z.risk)}</button>`).join('')||empty(warning)}
    ${button('profile','settings','Alert settings','link')}`)
}

function navigate(key) {
  page=key
  if(page==='incidents')queue='Active'
  modal.close()
  render()
  window.scrollTo(0,0)
}

function centerOn(id) {
  const z=sites[id]
  center=[z.x,z.y];zoom=1.8
  clearFilters()
  navigate('map')
  const pin=$('[data-act="zone:'+id+'"]')
  pin?.classList.add('highlight')
  pin?.focus({preventScroll:true})
}

function clearFilters() {
  filter={district:'',type:'',hour:''}
  layer='Risk zones'
  route=null
}

function showPath(r) {
  clearFilters()
  route=r
  zoom=1
  center=homeCenter
  navigate('map')
  const m=$('.map'),w=m.clientWidth,h=m.clientHeight
  const points=routePoints(r.path)
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
  center=[(Math.max(...xs)+Math.min(...xs))/2,(Math.max(...ys)+Math.min(...ys))/2]
  const fit=Math.min((w-128)/(Math.max(...xs)-Math.min(...xs)),(h-170)/(Math.max(...ys)-Math.min(...ys)))
  zoom=Math.min(3,fit/Math.min(w/930,h/565))
  place()
  if(r.hazards?.length) speak('Route includes '+r.hazards.length+' risk zones')
}

async function action(key) {
  const [act,v]=key.split(':'),id=Number(v)

  switch(act) {
    case 'go': return navigate(v)
    case 'close': return modal.close()
    case 'profile':return profile()
    case 'alerts':return alerts()
    case 'register':return login(true)
    case 'login':return login()
    case 'demo':case 'logout':
      await api('/auth/'+act,{role:v})
      localStorage.setItem('steps.demo',v||'')
      await refresh(true)

      return navigate('map')
    case 'privacy':
      return show('Privacy & data','<p>'+data.privacy+'</p>'+(data.user?'<div class="actions"><a class="btn" href="/api/account" download="safesteps.json">Export JSON</a>'+(data.user.demo?'':button('delete','trash-2','Delete account','btn danger'))+'</div>':''))
    case 'delete':return show('Delete account','<form id="delete"><label>Type '+esc(data.user.name)+' to confirm<input name="username" required></label>'+submit('Confirm deletion')+'</form>')
    case 'report':return report(v===undefined?9:id)
    case 'incident':return showIncident(id)
    case 'zone':return showZone(id)
    case 'focus':return centerOn(id)
    case 'plan':return v===undefined?plan():plan(id)
    case 'route':return showPath(plans[v])
    case 'patrol':{
      const stops=[...new Set(active.slice().sort((a,b)=>b.score-a.score).map(i=>i.site))].slice(0,4)

      if(!stops.length)return toast('No incidents to inspect')

      const legs=stops.slice(1).map((s,i)=>routes(stops[i],s,data.zones).recommended)
      plans={patrol:{path:[stops[0],...legs.flatMap(l=>l.path.slice(1))],minutes:legs.reduce((s,l)=>s+l.minutes,0),meters:legs.reduce((s,l)=>s+l.meters,0)}}
      return show('Priority inspection route',`<p>Inspect up to four locations in order of risk.</p>${stops.map((s,i)=>'<div class="row">'+(i+1)+'. '+sites[s].name+badge(data.zones[s].risk)+'</div>').join('')}${button('route:patrol','map','Show on map','btn primary')}`)
    }
    case 'clearRoute':route=null;zoom=1;center=homeCenter;return drawMap()
    case 'queue':queue=v;return render()
    case 'system':systemTab=v;return render()
    case 'advance':{
      const next=data.incidents.find(i=>i.id===id).status==='OPEN'?'IN_PROGRESS':'RESOLVED'

      await api('/api/incidents/'+id,{status:next},'PATCH')
      await refresh(true)
      modal.close()

      return toast('Incident #'+id+' · '+status[next])
    }
    case 'filters':return show('Map filters',`<form id="filters">
      <label>District<select name="district"><option value="">All districts</option>${options(districts,filter.district)}</select></label>
      <label>Issue type<select name="type"><option value="">All types</option>${problems(filter.type)}</select></label>
      <label>Hour of incident · Sofia<select name="hour"><option value="">All hours</option>${opts(Array.from({length:24},(_,i)=>[i,String(i).padStart(2,'0')+':00 – '+String(i).padStart(2,'0')+':59']),filter.hour)}</select></label>
      <div class="actions">${submit('Apply filters')}<button type="button" class="link" data-act="resetFilter">Reset</button></div></form>`)
    case 'resetFilter':clearFilters();modal.close();return drawMap()
    case 'layers':return show('Map layers',['Risk zones','Sensors','Forecast'].map((l,i)=>button('layer:'+l,['map','radio','sparkles'][i],l==='Forecast'?'One-hour forecast':l,'btn wide '+(l===layer?'selected':''))).join(''))
    case 'layer':layer=v;modal.close();return drawMap()
    case 'plus':zoom=Math.min(3,zoom*1.25);return place()
    case 'minus':zoom=Math.max(.6,zoom/1.25);return place()
    case 'home':zoom=1;center=homeCenter;return place()
    case 'sensor':{
      const s=await api('/api/sensors/'+v)

      return show(sensorName(s),`<p>${sites[s.site].name} · ${esc(s.model)}</p><small>${s.id}</small>
        ${rows([['Coordinates',s.latitude+', '+s.longitude],['Reporting interval','30 seconds'],['Assigned offset',s.reportAtSecond+' seconds']])}
        <h3>Recent readings</h3>${s.history.slice(-6).reverse().map(r=>'<div class="row">'+time(r.reportedAt)+'<b>'+r.surfaceTemperature+' °C · '+r.humidity+'% RH · '+r.slipperiness+'/100 slip</b></div>').join('')||empty('Waiting for gateway')}
        ${button('focus:'+s.site,'map','Show on map','btn primary')}`)
    }
    case 'enroll':return show('Add sensor',`<form id="enroll"><label>Model<input name="model" maxlength="32" value="ESP32" required></label><label>Location<select name="site">${locations(9)}</select></label><p>The device will join the next simulated gateway batch.</p>${submit('Connect sensor')}</form>`)
    case 'reset':return show('Reset simulation?',`<form id="reset"><p>Replace all reports, photos, sensor data, logs and district weights with sample data. Accounts are kept.</p>${submit('Reset simulation')}</form>`)
  }
}

async function save(form) {
  const b=Object.fromEntries(new FormData(form))
  const key=form.id

  if(key==='plan')return compare(+b.from,+b.to)

  if(key==='filters'){filter=b;route=null;modal.close();return drawMap()}

  if(key==='report') {
    const {latitude,longitude}=b.site==='gps'?{latitude:+b.latitude,longitude:+b.longitude}:sites[b.site]
    if(b.photo.size>1500000)throw Error('Choose a photo up to 1.5 MB')
      
    const photo=b.photo.size?await new Promise((ok,fail)=>{
      const r=new FileReader()
      r.onload=()=>ok(r.result)
      r.onerror=()=>fail(Error('Photo could not be read'))
      r.readAsDataURL(b.photo)
    }):null

    const item=await api('/api/reports',{type:b.type,at:Date.parse(b.observed),latitude,longitude,photo})

    await refresh(true)
    centerOn(item.site)
    toast('Report #'+item.id+' submitted · '+item.priority+' priority')

    return
  }

  if(key==='weights')await api('/api/weights',Object.fromEntries(districts.map(d=>[d,+b[d]])),'PATCH')

  if(key==='enroll')await api('/api/sensors',{...sites[b.site],model:b.model})

  if(key==='register'||key==='login') {
    await api('/auth/'+key,b)
    localStorage.setItem('steps.demo','')
  }

  if(key==='delete')await api('/api/account',b,'DELETE')

  if(key==='reset')await api('/api/reset',{})

  modal.close()
  await refresh(true)

  toast(({enroll:'Sensor added',register:'Account created',login:'Signed in',delete:'Account deleted',weights:'Priorities updated',reset:'Simulation reset'})[key])
}

document.addEventListener('submit',async e=>{
  e.preventDefault()
  const btn=e.submitter
  if(btn)btn.disabled=true
  if($('.error'))$('.error').textContent=''
  try {await save(e.target)} catch(err){error(err)} finally {if(btn)btn.disabled=false}
})

document.addEventListener('click',e=>{
  const target=e.target.closest('[data-act]')
  if(target)action(target.dataset.act).catch(error)
  if(!e.target.closest('.search')&&$('.results'))$('.results').hidden=true
})

document.addEventListener('change',async e=>{
  const el=e.target
  if(el.dataset.pref) {
    setPref(el.dataset.pref,el.checked)
    accessibility()
    if(el.dataset.pref==='voice'&&el.checked)speak('Voice warnings enabled')
  }
  if(el.id==='sensorFilter'){sensorFilter=el.value;render()}
  if(el.name==='site'&&$('#gps'))$('#gps').hidden=el.value!=='gps'
  if(el.dataset.role) {
    try {await api('/api/users',{id:el.dataset.role,role:el.value},'PATCH');await refresh(true);toast('Role updated')}catch(err){error(err)}
  }
})

function accessibility() {
  for(const key of ['large','contrast'])document.documentElement.classList.toggle(key,pref(key))
}

function search(el) {
  const matches=sites.filter(s=>(s.name+' '+s.district).toLowerCase().includes(el.value.toLowerCase().trim()))
  $('.results').innerHTML=matches.slice(0,6).map(s=>button('focus:'+s.id,'map-pin',s.name,'result')).join('')||empty('No locations found')
  $('.results').hidden=false
}

document.addEventListener('input',e=>{if(e.target.type==='search')search(e.target)})
document.addEventListener('keydown',e=>{
  if(e.target.type==='search') {
    if(e.key==='Escape')$('.results').hidden=true
    if(e.key==='Enter'||e.key==='ArrowDown')$('.result')?.[e.key==='Enter'?'click':'focus']()
  }
})

let drag
document.addEventListener('pointerdown',e=>{
  if(e.target.closest('.map')&&!e.target.closest('button,a,.mapTop,.legend')) {
    drag=[e.clientX,e.clientY,...center]
    $('.map').setPointerCapture(e.pointerId)
  }
})

document.addEventListener('pointermove',e=>{
  if(!drag||!$('.world'))return
  const scale=$('.world').offsetWidth/1000
  center=[drag[2]+(drag[0]-e.clientX)/scale,drag[3]+(drag[1]-e.clientY)/scale]
  place()
})

for(const event of ['pointerup','pointercancel'])document.addEventListener(event,()=>drag=null)

let request=0

async function refresh(force=false) {
  const serial=++request
  let next=await api('/api/state')
  const role=localStorage.getItem('steps.demo')??'Administrator'
  
  if(!next.user && roles.includes(role)) {
    await api('/auth/demo',{role})
    next=await api('/api/state')
  }

  if(serial!==request)return

  const prev=data
  data=next
  active=data.incidents.filter(i=>i.status!=='RESOLVED')
  const newHazard=prev&&active.find(i=>i.score>=70&&!prev.incidents.some(p=>p.id===i.id))

  if(newHazard) {
    const msg='High risk near '+sites[newHazard.site].name
    speak(msg)
    toast((pref('watch')?'Watch alert · ':'')+msg)
  }

  if(force||!prev||prev.user?.role!==data.user?.role)return render()

  if(page==='map') {
    $('.metrics').innerHTML=metrics()
    $('.feed').innerHTML=feed()
    $('#updated').textContent='Updated '+time(data.lastBatch)
    $('.live').outerHTML=liveText()
    $('.bell').classList.toggle('dot',active.length>0)
    drawMap()
  } else if(!$('#weights'))render()
}

async function start() {
  accessibility()
  await refresh(true)

  const stream=new EventSource('/events')

  stream.onmessage=e=>{if(+e.data!==data.version)refresh().catch(error)}
  stream.onerror=()=>{stream.onopen=()=>refresh(true).catch(error)}

  setInterval(()=>{if(!isLive()&&$('.live'))$('.live').outerHTML=liveText()},5000)
}

start().catch(e=>{error(e);$('main').innerHTML='<div class="empty">Connection failed. <a href="/">Retry</a></div>'})
