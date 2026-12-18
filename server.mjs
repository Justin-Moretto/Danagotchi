import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {mkdirSync,readFileSync,readdirSync} from 'node:fs'
import {extname} from 'node:path'

const key = process.env.CARD_KEY
if (process.env.NODE_ENV === 'production' && !key) throw Error('Set CARD_KEY first')
const dir = process.env.DATA_DIR || 'data'
mkdirSync(dir,{recursive:true})
const db = new DatabaseSync(dir+'/card.sqlite')
db.exec('CREATE TABLE IF NOT EXISTS wishes(id INTEGER PRIMARY KEY, name TEXT NOT NULL, message TEXT NOT NULL)')
const all = db.prepare('SELECT * FROM wishes ORDER BY id')
const add = db.prepare('INSERT INTO wishes(name,message) VALUES (?,?) RETURNING *')
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain'}
const assets = new Map(readdirSync('public').filter(f=>types[extname(f)]).map(f=>['/'+f,readFileSync('public/'+f)]))
const clips = readdirSync(dir).filter(f=>/^[\w-]+\.mp3$/i.test(f))
let recent = []
createServer(async (req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Referrer-Policy','no-referrer')
  const send = (status,data)=> {
    res.writeHead(status,{'Content-Type':'application/json'})
    res.end(JSON.stringify(data))
  }
  try {
    const path = req.url.split('?')[0]
    if(path !== '/api/wishes' && path !== '/api/music' && !path.startsWith('/music/')){
      const file = path==='/'?'/index.html':path
      if(!assets.has(file)) return send(404,null)
      res.setHeader('Content-Type',types[extname(file)])
      return res.end(assets.get(file))
    }
    const auth = req.headers['x-card-key']
    if(key && auth!==key) return send(403,null)
    if(path==='/api/music') return send(200,clips)
    if(path.startsWith('/music/')){
      const file = path.slice(7)
      if(!clips.includes(file)) return send(404,null)
      res.setHeader('Content-Type','audio/mpeg')
      return res.end(readFileSync(dir+'/'+file))
    }
    if(req.method==='GET') return send(200,all.all())
    if(req.method!=='POST'||req.headers['content-type']!=='application/json') return send(400,null)
    let body=''
    req.setEncoding('utf8')
    for await(const part of req){
      body+=part
      if(body.length>4096) return send(413,null)
    }
    let wish
    try {wish=JSON.parse(body)} catch {return send(400,null)}
    const name=String(typeof wish?.name==='string'?wish.name:'').trim()
    const message=String(typeof wish?.message==='string'?wish.message:'').trim()
    if(!name||!message||name.length>40||message.length>300) return send(400,null)
    recent=recent.filter(t=>Date.now()-t<60000)
    if(recent.length>=30) return send(429,null)
    recent.push(Date.now())
    send(201,add.get(name,message))
  } catch {send(500,null)}
}).listen(Number(process.env.PORT||3000),'0.0.0.0')
