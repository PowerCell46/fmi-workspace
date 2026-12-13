import {createServer} from 'node:http'
import {readFileSync,readdirSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {randomUUID,randomBytes,scryptSync,timingSafeEqual} from 'node:crypto'
import {sites,types,districts,roles,readings,priority,risk,routes,nearest,distance} from './public/model.mjs'

const assets=new URL('./public/',import.meta.url)
const files=new Map(readdirSync(assets).map(name=>['/'+name,readFileSync(new URL(name,assets))]))
const compressed=new Map([...files].filter(([name])=>/\.(svg|mjs|css)$/.test(name))
  .map(([name,body])=>[name,gzipSync(body)]))

const mime={html:'text/html',css:'text/css',mjs:'text/javascript',svg:'image/svg+xml',woff2:'font/woff2'}
const sessions=new Map(), listeners=new Set()
const users=roles.map((role,i)=>({id:i+1,name:['Maria Ivanova','Petar Iliev','Elena Petrova','Alex Vasilev'][i],role,demo:true}))
const admin='Administrator', operator='Operator'
const weights=Object.fromEntries(districts.map(d=>[d,1]))
const logs=[],archive=[],sensors=[],incidents=[],photos=new Map()
let lastBatch, samples=0, nextId=101, version=0

function log(source,event) {
  logs.unshift({at:Date.now(),source,event})
  logs.length=Math.min(60,logs.length)
}

function notify() {
  version++
  for(const client of listeners) client.write('data: '+version+'\n\n')
}

function addSensor(site,model,index,point=sites[site]) {
  const {latitude,longitude}=point
  const sensor={id:randomUUID(),number:index+1,site,latitude,longitude,model,reportAtSecond:index%30,history:[]}
  sensors.push(sensor)
  return sensor
}

function ingest(batch,time) {
  for(const [sensor,reading] of batch) {
    Object.assign(sensor,reading,{reportedAt:time})
    sensor.history.push({...reading,reportedAt:time})
    if(sensor.history.length>30) sensor.history.shift()
  }
  samples+=batch.length
  lastBatch=time
}

function assess(item) {
  const site=sites[item.site], sensor=sensors[item.site]
  const urgency=types[item.type][2]
  const probability=Math.min(99,Math.round(urgency*.7+sensor.slipperiness*.28+(photos.has(item.id)?5:0)))
  const score=Math.min(99,Math.round((urgency*.75+probability*.25)*weights[site.district]))

  Object.assign(item,{score,probability,priority:priority(score),assessedAt:Date.now()})
}

function file(site,type,at,userId=null,photo,point=sites[site]) {
  const item={id:nextId++,site,type,at,userId,status:'OPEN',latitude:point.latitude,longitude:point.longitude,photo:!!photo}

  if(photo) photos.set(item.id,photo)
    
  incidents.unshift(item)
  assess(item)
  return item
}

function seed() {
  sensors.length=incidents.length=logs.length=archive.length=0
  photos.clear()
  samples=0

  for(const d of districts) weights[d]=1

  const now=Date.now()

  for(let i=0;i<160;i++) addSensor(i%sites.length,i%2?'DHT11':'ESP32',i)

  for(let j=29;j>=0;j--) {
    const t=now-30000*j
    ingest(sensors.map((s,i)=>[s,readings(i,Math.floor(t/30000))]),t)
  }

  for(let j=0;j<52;j++) {
    const item=file((j*7)%sites.length,Object.keys(types)[j%8],now-(j*190+110)*60000)
    item.status='RESOLVED'
    item.resolved=item.at+(15+j%7*9)*60000
  }

  const issues=['SLIPPERY_SURFACE','FLOODED_SURFACE','OBSTRUCTION','SURFACE_DAMAGE','SLIPPERY_SURFACE','DRAINAGE_ISSUE','OBSTRUCTION','FLOODED_SURFACE']

  for(let i=7;i>=0;i--) {
    const item=file(i,issues[i],now-[2,5,12,18,24,34,41,55][i]*60000)
    if(i>5) item.status='IN_PROGRESS'
  }

  log('AI assessment','8 open reports ranked')
  log('Sensor service','160 sensors connected')
}

seed()
setInterval(()=>{
  archive.push({at:Date.now(),samples,counts:zones().map(s=>s.score)})
  if(archive.length>56) archive.shift()
  log('Data warehouse','Six-hour snapshot archived')
  notify()
},21600000).unref()

function zones() {
  return sites.map(site=>{
    const report=incidents.filter(i=>i.site===site.id && i.status!=='RESOLVED').sort((a,b)=>b.score-a.score)[0]
    const latest=sensors.filter(s=>s.site===site.id)
    const slip=Math.max(...latest.map(s=>s.slipperiness))
    const score=Math.max(report?.score||0,slip)
    const forecast=Math.min(99,Math.round(score*.8+latest[0].humidity*.2+(latest[0].surfaceTemperature<0?5:0)))

    return {...site,score,risk:risk(score),incident:report?.id,forecast}
  })
}

function check(ok,msg='Invalid request',code=400) {
  if(!ok) throw Object.assign(Error(msg),{code})
}

const validPoint=p=>Number.isFinite(p.latitude)&&Number.isFinite(p.longitude)&&distance(p,nearest(p))<1500
const profile=({id,name,role,demo})=>({id,name,role,demo})
const privacy='This local simulation keeps accounts, hashed passwords, reports, coordinates and optional photos in server memory to demonstrate sign-in and incident handling. Reports and photos are shared with signed-in demo users. Deleting your account unlinks your reports and removes your photos. Restarting the server clears all submitted data. Accessibility choices stay in this browser. Use fictional data only.'
export const server=createServer(async(req,res)=>{
  const {pathname,searchParams:q}=new URL(req.url,'http://localhost')
  const path=pathname==='/'?'/index.html':pathname
  const method=req.method
  const json=data=>{res.setHeader('content-type','application/json');res.end(JSON.stringify(data))}

  res.setHeader('cache-control','no-store')
  res.setHeader('x-content-type-options','nosniff')

  try {
    if(method==='GET' && files.has(path)) {
      res.setHeader('content-type',mime[path.split('.').pop()]||'text/plain')
      if(path==='/sofia.svg')res.setHeader('cache-control','public, max-age=3600')
      res.setHeader('vary','Accept-Encoding')
      if(compressed.has(path)&&/\bgzip\b/.test(req.headers['accept-encoding'])) {
        res.setHeader('content-encoding','gzip')
        return res.end(compressed.get(path))
      }
      return res.end(files.get(path))
    }

    if(path==='/events') {
      res.writeHead(200,{'content-type':'text/event-stream','connection':'keep-alive'})
      listeners.add(res)
      res.write('data: '+version+'\n\n')
      res.on('close',()=>listeners.delete(res))
      return
    }

    if(path==='/health') return json({ok:true})
    if(path==='/api/privacy') return json({privacy})

    const token=req.headers.cookie?.match(/(?:^|; )session=([^;]+)/)?.[1]
    const session=sessions.get(token)
    const user=session && session.until>Date.now() && users.find(u=>u.id===session.id)
    const allow=(...permitted)=>check(user && (!permitted.length||permitted.includes(user.role)),'Sign in with an authorized role',403)

    function login(u) {
      sessions.delete(token)
      const key=randomUUID()
      sessions.set(key,{id:u.id,until:Date.now()+86400000})
      res.setHeader('set-cookie','session='+key+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=86400')
      return json(profile(u))
    }

    let b={}
    if(method!=='GET') {
      check(!req.headers.origin || new URL(req.headers.origin).host===req.headers.host,'Invalid origin',403)
      const parts=[]
      let size=0

      for await(const part of req) {
        size+=part.length
        check(size<2400000,'Photo is too large')
        parts.push(part)
      }
      if(size) b=JSON.parse(Buffer.concat(parts))
    }

    if(path.startsWith('/gateway/')) {
      check(req.headers['x-gateway-key']===(process.env.GATEWAY_KEY||'demo-only'),'Invalid gateway key',403)
      
      if(path==='/gateway/sensors') return json(sensors.map(({id,site})=>({id,site})))

      if(path==='/gateway/batch' && method==='POST') {
        check(Array.isArray(b)&&b.length>0)

        const byId=new Map(sensors.map(s=>[s.id,s]))
        const batch=b.map(({id,surfaceTemperature,humidity,slipperiness})=>{
          check(byId.has(id)&&[surfaceTemperature,humidity,slipperiness].every(Number.isFinite)&&humidity>=0&&humidity<=100&&slipperiness>=0&&slipperiness<=100)
          return [byId.get(id),{surfaceTemperature,humidity,slipperiness}]
        })

        ingest(batch,Date.now())
        log('IoT gateway',batch.length+' readings received · map updated')
        notify()

        return json({accepted:batch.length})
      }
    }

    if(path.startsWith('/auth/')&&method==='POST') {
      if(path==='/auth/demo') {
        const u=users.find(u=>u.demo && u.role===b.role)
        check(u)

        return login(u)
      }

      if(path==='/auth/logout') {sessions.delete(token);return json({})}

      if(path==='/auth/refresh') {allow();return login(user)}
      const name=String(b.username||'').trim()
      check(/^[\p{L}\d_. -]{3,30}$/u.test(name)&&typeof b.password==='string'&&b.password.length>=8,'Use 3–30 letters or numbers and a password of at least 8 characters.')
      const u=users.find(u=>u.name.toLowerCase()===name.toLowerCase())

      if(path==='/auth/register') {
        check(!u,'Username taken')

        const salt=randomBytes(16)
        const account={id:randomUUID(),name,role:'Citizen',salt,hash:scryptSync(b.password,salt,32)}

        users.push(account)
        notify()
        return login(account)
      }

      check(path==='/auth/login'&&u?.hash&&timingSafeEqual(scryptSync(b.password,u.salt,32),u.hash),'Incorrect credentials',401)
      return login(u)
    }

    const map=zones()
    if(path.startsWith('/api/v1/')&&method==='GET') {
      function point(prefix='') {
        const a=prefix?'destLat':'lat',o=prefix?'destLon':'lon'
        const p={latitude:Number(q.get(a)),longitude:Number(q.get(o))}

        check(q.has(a)&&q.has(o)&&validPoint(p),'Use coordinates in central Sofia')
        return p
      }

      if(path==='/api/v1/alternative-routes') return json({...routes(nearest(point()).id,nearest(point('dest')).id,map),sites})

      const nearby=q.has('lat')||q.has('lon') ? map.filter(z=>distance(z,point())<=Number(q.get('radius')||1000)):map

      if(path==='/api/v1/current-walking-routes-state') return json(nearby)
      if(path==='/api/v1/hazards-notifications') return json(nearby.filter(z=>z.score>=35))
      if(path==='/api/v1/risk-forecast') return json(nearby.map(({name,forecast})=>({name,score:forecast,risk:risk(forecast),minutesAhead:60})))
    }

    if(path==='/api/state') return json({
      version,user:user?profile(user):null,privacy,zones:map,lastBatch,samples,
      incidents:incidents.map(({userId,...i})=>({...i,photo:!!user&&i.photo,mine:userId===user?.id})),
      sensors:sensors.map(({history,...s})=>s),
      ...(user?.role===admin?{users:users.map(profile),weights,logs,archive}:{})
    })

    allow()

    if(path==='/api/account'&&method==='GET') return json({user:profile(user),reports:incidents.filter(i=>i.userId===user.id).map(i=>({...i,photo:photos.get(i.id)}))})

    if(path==='/api/account'&&method==='DELETE') {
      check(!user.demo&&b.username===user.name,'Confirm your username')
      users.splice(users.indexOf(user),1)

      for(const i of incidents.filter(i=>i.userId===user.id)) {
        i.userId=null
        i.photo=false
        photos.delete(i.id)
      }

      sessions.delete(token)
    } else if(path==='/api/reports'&&method==='POST') {
      check(Object.hasOwn(types,b.type)&&validPoint(b),'Select a location in central Sofia')
      check(!b.photo||/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(b.photo),'Invalid image')
      check(Number.isFinite(b.at)&&b.at<=Date.now()+60000&&b.at>0,'Choose a valid observation time')

      const item=file(nearest(b).id,b.type,b.at,user.id,b.photo,b)

      log('Incident service','Report #'+item.id+' assessed · '+item.priority)
      notify()

      return json(item)
    } else if(path.startsWith('/api/photo/')) return json({src:photos.get(Number(path.split('/').pop()))})
    else if(path==='/api/sensors'&&method==='POST') {
      allow(admin)
      check(validPoint(b)&&typeof b.model==='string'&&b.model.trim()&&b.model.length<=32)

      const sensor=addSensor(nearest(b).id,b.model,sensors.length,b)

      log('Sensor service','Enrolled sensor '+sensor.number)
      notify()

      return json(sensor)
    } else if(path.startsWith('/api/sensors/')) {
      const s=sensors.find(s=>s.id===path.split('/').pop())
      check(s,'Sensor not found',404)

      return json(s)
    } else if(path==='/api/incidents') {
      allow(admin,operator)

      return json(incidents.filter(i=>(!q.has('status')||i.status===q.get('status'))&&(!q.has('priority')||i.priority===q.get('priority'))).sort((a,b)=>b.score-a.score))
    } else if(path.startsWith('/api/incidents/')) {
      allow(admin,operator)

      const item=incidents.find(i=>i.id===Number(path.split('/').pop()))

      check(item,'Incident not found',404)

      if(method==='GET') return json(item)

      check(method==='PATCH'&&({OPEN:'IN_PROGRESS',IN_PROGRESS:'RESOLVED'})[item.status]===b.status&&b.status,'Status changed. Reopen this incident.',409)
      item.status=b.status

      if(item.status==='RESOLVED') item.resolved=Date.now()

      log('Maintenance','Incident #'+item.id+' · '+item.status)
    } else {
      allow(admin)

      if(path==='/api/users'&&method==='PATCH') {
        const target=users.find(u=>!u.demo&&u.id===b.id)

        check(target&&roles.includes(b.role))
        target.role=b.role
        log('User service','Access level changed')
      } else if(path==='/api/weights'&&method==='PATCH') {
        check(districts.every(d=>Number.isFinite(b[d])&&b[d]>=.5&&b[d]<=1.5))

        for(const d of districts) weights[d]=b[d]

        incidents.filter(i=>i.status!=='RESOLVED').forEach(assess)
        log('AI assessment','District weights updated')
      } else if(path==='/api/reset'&&method==='POST') seed()
      else check(false,'Not found',404)
    }

    notify()
    json({ok:true})
  } catch(err) {
    res.statusCode=Number.isInteger(err.code)?err.code:400
    json({error:err.message})
  }
})

server.listen(Number(process.env.PORT||8080),'0.0.0.0')
