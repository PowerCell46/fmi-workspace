import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {sites,routes,routePoints} from './public/model.mjs'

process.env.PORT='0'
const {server}=await import('./server.mjs')
if(!server.listening) await once(server,'listening')
test.after(()=>server.close())
const base='http://127.0.0.1:'+server.address().port

function client() {
  let cookie=''
  return async (url,body,method=body?'POST':'GET',expected=200)=>{
    const response=await fetch(base+url,{method,headers:{cookie},body:JSON.stringify(body)})
    if(response.headers.has('set-cookie'))cookie=response.headers.get('set-cookie').split(';')[0]
    const result=await response.json()
    assert.equal(response.status,expected,result.error)
    return result
  }
}

test('Sofia map is bundled, compressed and cacheable',async()=>{
  const response=await fetch(base+'/sofia.svg',{headers:{'accept-encoding':'gzip'}})
  assert.equal(response.status,200)
  assert.equal(response.headers.get('content-type'),'image/svg+xml')
  assert.equal(response.headers.get('content-encoding'),'gzip')
  assert.match(response.headers.get('cache-control'),/max-age=/)
  assert.match(await response.text(),/OpenStreetMap contributors/)
})

test('map and walking routes',async()=>{
  const read=client()
  const map=await read('/api/v1/current-walking-routes-state')
  assert.equal(map.length,20)
  const {recommended,shortest}=routes(8,5,map)
  assert.ok(recommended.hazards.length<shortest.hazards.length)
  assert.ok(recommended.meters>shortest.meters)
  assert.ok(routePoints(shortest.path).length>shortest.path.length)
  for(const a of sites)for(const b of sites) {
    const {path}=routes(a.id,b.id,map).recommended
    assert.equal(path[0],a.id)
    assert.equal(path.at(-1),b.id)
    const points=routePoints(path)
    for(const [x,y] of points) {
      assert.ok(x>=-250 && x<=1250 && y>=-225 && y<=825)
    }
    for(const [{x,y},p] of [[a,points[0]],[b,points.at(-1)]]) {
      assert.ok(Math.hypot(p[0]-x,p[1]-y)<=1.5)
    }
  }
  assert.equal((await read('/api/v1/risk-forecast')).length,map.length)
})

test('citizen report, operator queue, resolution and account deletion',async()=>{
  const citizen=client(),operator=client()
  const account={username:'Example',password:'demo-password'}
  await citizen('/auth/register',account)
  await citizen('/api/incidents',undefined,'GET',403)
  await operator('/auth/demo',{role:'Operator'})
  const incident=await citizen('/api/reports',{...sites[9],at:Date.now(),type:'SLIPPERY_SURFACE'})
  assert.equal((await citizen('/api/state')).zones[9].risk,'High')
  const queue=await operator('/api/incidents?status=OPEN&priority=HIGH')
  assert.ok(queue.some(i=>i.id===incident.id))
  const url='/api/incidents/'+incident.id
  await operator(url,{status:'IN_PROGRESS'},'PATCH')
  await operator(url,{status:'IN_PROGRESS'},'PATCH',409)
  await operator(url,{status:'RESOLVED'},'PATCH')
  assert.equal((await citizen('/api/state')).zones[9].risk,'Safe')
  assert.equal((await citizen('/api/account')).reports.length,1)
  await citizen('/api/account',{username:account.username},'DELETE')
  assert.equal((await operator(url)).userId,null)
})

test('admin sensor enrollment and gateway delivery',async()=>{
  const admin=client()
  await admin('/auth/demo',{role:'Administrator'})
  const {id}=await admin('/api/sensors',{...sites[6],model:'Demo sensor'})
  const batch=[{id,surfaceTemperature:-1,humidity:85,slipperiness:92}]
  await admin('/gateway/batch',batch,'POST',403)
  const response=await fetch(base+'/gateway/batch',{method:'POST',headers:{'x-gateway-key':process.env.GATEWAY_KEY||'demo-only'},body:JSON.stringify(batch)})
  assert.equal(response.status,200)
  assert.equal((await admin('/api/sensors/'+id)).history.length,1)
  assert.equal((await admin('/api/state')).zones[6].risk,'High')
})
