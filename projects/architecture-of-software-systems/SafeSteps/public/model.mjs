import {coordinates,links} from './city.mjs'

export const types = {
  SLIPPERY_SURFACE: ['Slippery surface', 'snowflake', 84],
  FLOODED_SURFACE: ['Flooding', 'waves', 81],
  OBSTRUCTION: ['Obstruction', 'construction', 58],
  SURFACE_DAMAGE: ['Surface damage', 'triangle-alert', 55],
  DRAINAGE_ISSUE: ['Drainage issue', 'droplets', 46],
  DAMAGED_INFRASTRUCTURE: ['Damaged infrastructure', 'hammer', 66],
  ACCESSIBILITY: ['Accessibility barrier', 'accessibility', 68],
  OTHER: ['Other hazard', 'circle-alert', 42]
}
export const districts = ['Sredets', 'Vazrazhdane', 'Oborishte', 'Triaditsa', 'Lozenets']
export const roles = ['Citizen', 'Operator', 'Analyst', 'Administrator']

// The same local projection as sofia.svg, with north at the top.
export const sites = [
  ['Vitosha Boulevard',3],
  ["Eagles’ Bridge",0],
  ['Mall of Sofia',1],
  ['Alexander Nevsky Cathedral',2],
  ['Borisova Garden',0],
  ['National Palace of Culture',3],
  ['Russian Monument',1],
  ['Zaimov Park',2],
  ['Serdika Station',0],
  ['City Garden',0],
  ['Sofia University',0],
  ['Five Corners',3],
  ['Central Market Hall',1],
  ['Doctor’s Garden',2],
  ['Vasil Levski Stadium',0],
  ['Opalchenska Station',1],
  ['South Park',4],
  ['Lion’s Bridge',2],
  ['Pirogov Hospital',1],
  ['Yavorov Boulevard',0]
].map(([name,d],id)=>{
  const [latitude,longitude]=coordinates[id]
  const x=Math.round(500+(longitude-23.3251)*17730)
  const y=Math.round(300+(42.6951-latitude)*24100)
  return {id,name,x,y,district:districts[d],latitude,longitude}
})

export function distance(a,b) {
  return Math.hypot((a.latitude-b.latitude)*111000, (a.longitude-b.longitude)*82000)
}
export function nearest(point) {
  return sites.reduce((a,b) => distance(a,point)<distance(b,point) ? a:b)
}
export function priority(score) {
  return score >= 90 ? 'CRITICAL' : score >= 70 ? 'HIGH' : score >= 45 ? 'MEDIUM' : 'LOW'
}
export function risk(score) {
  return score >= 70 ? 'High' : score >= 35 ? 'Moderate' : 'Safe'
}
export function readings(index, tick) {
  const phase = index*2.7 + tick*.7
  const wet = [0,1,4,7].includes(index % sites.length)
  return {
    surfaceTemperature: +(2.9 + Math.sin(tick*.29)*.9 + Math.cos(phase)*1.6 - (wet ? 4.5 : 0)).toFixed(1),
    humidity: Math.round(71 + Math.sin(phase)*8 + (wet ? 17 : 0)),
    slipperiness: Math.round((wet ? 79 : 18) + Math.cos(phase)*9)
  }
}

// Use the same street geometry for the risk-weighted graph and map overlay.
const graph=sites.map(()=>new Map())
for(const [a,b,meters,points] of links) {
  graph[a].set(b,{meters,points})
  graph[b].set(a,{meters,points:points.toReversed()})
}
export function routePoints(path) {
  if(path.length===1)return [[sites[path[0]].x,sites[path[0]].y]]
  return path.slice(1).flatMap((id,i)=>graph[path[i]].get(id).points)
}

export function routes(from,to,zones) {
  function walk(avoid) {
    const costs = sites.map(()=>Infinity), paths = [], open = new Set(sites.map(s=>s.id))
    costs[from]=0
    paths[from]=[from]
    while(open.size) {
      const current = [...open].sort((a,b)=>costs[a]-costs[b])[0]
      open.delete(current)
      if(current===to) break
      for(const [next,link] of graph[current]) {
        if(!open.has(next)) continue
        const score=zones[next].score
        const cost=costs[current]+link.meters+(avoid && next!==to && score>=35 ? score*24 : 0)
        if(cost<costs[next]) {
          costs[next]=cost
          paths[next]=[...paths[current], next]
        }
      }
    }
    const path=paths[to]
    const meters=path.slice(1).reduce((sum,id,i)=>sum+graph[path[i]].get(id).meters,0)
    return {path, meters, minutes:Math.ceil(meters/78), hazards:path.filter(i=>zones[i].score>=35)}
  }
  return {recommended:walk(true), shortest:walk(false)}
}
