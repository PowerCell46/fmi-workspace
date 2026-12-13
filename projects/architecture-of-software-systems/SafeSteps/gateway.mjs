import {readings,sites} from './public/model.mjs'

const url = process.env.API_URL || 'http://localhost:8080'
async function transmit() {
  try {
    const headers={'x-gateway-key':process.env.GATEWAY_KEY || 'demo-only'}
    const response=await fetch(url+'/gateway/sensors',{headers})

    if(!response.ok) throw Error(response.statusText)

    const sensors=await response.json()
    const batch=sensors.map(({id,site},i)=>({id,...readings(site+Math.floor(i/sites.length)*sites.length,Math.floor(Date.now()/30000))}))
    const result=await fetch(url+'/gateway/batch',{method:'POST',headers,body:JSON.stringify(batch)})

    if(!result.ok) throw Error(result.statusText)
      
    console.log(new Date(),batch.length,'measurements delivered')
    setTimeout(transmit,30000)
  } catch(error) {
    console.error('Gateway retry:',error.message)
    setTimeout(transmit,3000)
  }
}
transmit()
