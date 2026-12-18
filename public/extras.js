const $ = selector => document.querySelector(selector)
const key = new URLSearchParams(location.hash.slice(1)).get('card') || ''
const headers = {'X-Card-Key':key}
async function wishes(data){
  const db = window.hostedCard
  if(window.pagesMusic && (!db || !key)) throw Error("Card invitation required")
  const endpoint = db ? db.url+'/rest/v1/dana_wishes'+(data?'':'?select=*&order=id.asc&limit=1000') : '/api/wishes'
  const requestHeaders = {...headers}
  if(db) Object.assign(requestHeaders,{apikey:db.publishable,Prefer:'return=representation'})
  const request = {headers:requestHeaders}
  if(data){
    requestHeaders['Content-Type']='application/json'
    Object.assign(request,{method:'POST',body:JSON.stringify(data)})
  }
  const response=await fetch(endpoint,request)
  if(!response.ok) throw Error()
  const result=await response.json()
  return db && data ? result[0] : result
}
let pages = [], page = 0
const error = $('#error')
const sign = $('#sign')
function showPage(n){
  page = n
  $("footer").hidden=pages.length<2
  $('#page p').textContent = pages[n]?.message ?? "Be the first to sign Dana’s card!"
  $('#page strong').textContent = pages[n] ? '— '+pages[n].name : ''
  $('footer span').textContent = (n+1)+' / '+pages.length
  $('#prev').disabled = !n
  $('#next').disabled = n>=pages.length-1
  $('#page').animate([{transform:'rotateY(-30deg)',opacity:.4}, {transform:'none',opacity:1}],200)
}
function writing(active){
  sign.hidden = !active
  $('#reader').hidden = active
  error.textContent = ''
}
$('#gift').onclick = async ()=>{
  writing(false)
  card.showModal()
  $("#page p").textContent="Loading…"
  $("#page strong").textContent=""
  $("footer").hidden=true
  $('#write').disabled = true
  try {
    pages = await wishes()
    showPage(0)
    $('#write').disabled = false
  } catch { $("#page p").textContent=""; error.textContent=window.pagesMusic && !window.hostedCard ? 'Card signing opens soon.' : 'Couldn’t load notes. Reopen the original invitation link.' }
}
$('#prev').onclick = ()=>showPage(page-1)
$('#next').onclick = ()=>showPage(page+1)
$('#write').onclick = ()=>writing(true)
$('#cancel').onclick = ()=>writing(false)
sign.onsubmit = async e=>{
  e.preventDefault()
  const data = Object.fromEntries(new FormData(sign))
  if(!data.name.trim()||!data.message.trim()){
    error.textContent='Please add both your name and a message.'
    return
  }
  const button = $('#sign button:last-child')
  button.disabled = true
  try {
    pages.push(await wishes(data))
    sign.reset()
    writing(false)
    showPage(pages.length-1)
  } catch {error.textContent='Couldn’t save. Please try again in a minute.'}
  finally {button.disabled=false}
}
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())

const bella = $('#bella')
const mirror = $('#mirror')
const unlocks = $('#unlocks')
mirror.innerHTML = dana.innerHTML.replace(/id="(.*?)"/g,'id="preview-$1"').replace('url(#shirt)','url(#preview-shirt)')
const hints = {
  Glasses:'Try Coffee, Dance or Nap.',
  Jersey:'Equip any unlocked item.',
  'Cowboy hat':'Dance to Texas or fill Caffeine.',
  'Santa hat':'Dance to Drake.',
  Dress:'Dance to Campagnola or Piano.',
  Bella:'Fill all three meters or let all three run empty.'
}
const options = {hat:['None','Glasses','Cowboy hat','Santa hat'],look:['Casual','Jersey','Dress'],pet:['None','Bella']}
state.earned ||= []
const available = item => !hints[item] || state.earned.includes(item)
const hint = $('#hint')
const reward = $('#reward')
let rewardTimer
let pulseTimer
function earn(item){
  if(available(item)) return
  state.earned.push(item)
  if (state.earned.length <= 2 && !unlocks.open) {
    const button = $("#closet")
    button.classList.add("highlight")
    clearTimeout(pulseTimer)
    pulseTimer = setTimeout(()=>button.classList.remove("highlight"), 6000)
  }
  equip()
  const notice = item+' unlocked!'
  const popup = unlocks.open ? $("#menuReward") : reward
  clearTimeout(rewardTimer)
  for (const other of [reward,$("#menuReward")]) {
    if (other !== popup) other.hidden=true
  }
  popup.textContent = popup.hidden ? notice : popup.textContent+" · "+notice
  popup.hidden=false
  rewardTimer=setTimeout(()=>popup.hidden=true,3000)
}
function equip(){
  for(const [id,choices] of Object.entries(options)){
    const item=state[id]
    const choice=choices.includes(item)&&available(item)?item:choices[0]
    state[id]=choice
    dana.dataset[id] = mirror.dataset[id] = choice.split(' ')[0].toLowerCase()
    document.querySelectorAll('#'+id+' button').forEach(b=>{
      const locked = !available(b.value)
      b.textContent = locked ? "????" : b.value
      b.setAttribute("aria-pressed",b.value===choice)
      b.classList.toggle("locked",locked)
    })
  }
  bella.hidden = state.pet!=='Bella'
  update()
}
for(const [id,choices] of Object.entries(options)){
  for(const choice of choices){
    const b = document.createElement('button')
    b.value = choice
    b.onclick = ()=>{
      if(!available(choice)){
        hint.textContent=hints[choice]
        return
      }
      hint.textContent=''
      state[id]=choice
      equip()
      if(hints[choice]) earn('Jersey')
    }
    $('#'+id).append(b)
  }
}
$('#closet').onclick = ()=>{
  clearTimeout(pulseTimer)
  $("#closet").classList.remove("highlight")
  hint.textContent=state.earned.length<6?'Tap a lock for a hint.':''
  unlocks.showModal()
}
$('#done').onclick = ()=>unlocks.close()
equip()
let petTimer, right = true
setInterval(()=>{
  if(busy||bella.hidden||document.hidden||document.querySelector('dialog[open]')) return
  right = !right
  bella.style.left = right?'81%':'18%'
  bella.classList.toggle('right',right)
},4800)
bella.onclick = ()=>{
  const x = parseFloat(getComputedStyle(bella).left)/bella.parentElement.clientWidth * 100
  const left = x < 50
  react('approach walk',null,-1)
  bella.style.left = left?'23%':'77%'
  dana.style.left = left?'42%':'58%'
  bella.className = left?'approach right':'approach'
  petTimer = setTimeout(()=>{
    dana.className = left?'pet flip':'pet'
    bella.classList.add('loved')
    if (Math.random() < 0.4) speak('Good girl, Bella! ♥')
    update(1)
  },750)
}

const actions = [...document.querySelectorAll('nav button')]
let playing, clips = [], previous
function stopMusic(){
  if(playing) playing.pause()
  playing = null
}

const coffeeSounds = [], sleepSounds = []
let lastCoffee
actions.forEach(button=>button.disabled=true)
async function loadMusic(){
  const hosted=window.pagesMusic
  const files=hosted || await fetch('/api/music',{headers}).then(r=>r.ok?r.json():[])
  let secret
  if(hosted){
    if(!/^[0-9a-f]{64}$/.test(key)) return
    const bytes=Uint8Array.from(key.match(/../g),s=>parseInt(s,16))
    secret=await crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['decrypt'])
  }
  await Promise.allSettled(files.map(async file=>{
    const r = hosted ? await fetch('./'+file+'.bin') : await fetch('/music/'+file,{headers})
    if(!r.ok) return
    let bytes=await r.arrayBuffer()
    if(hosted) bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},secret,bytes.slice(12))
    const url=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}))
    const pool = file.startsWith("coffee") ? coffeeSounds : file==="sleepsfx.mp3" ? sleepSounds : clips
    pool.push({file,url})
  }))
}
loadMusic().catch(()=>{}).finally(()=>actions.forEach(button=>button.disabled=false))

function playDance(){
  react('dance',lines[1],1)
  if(!clips.length) return
  clearTimeout(timer)
  const choices = clips.length>1 ? clips.filter(url=>url!==previous) : clips
  previous = choices[Math.floor(Math.random()*choices.length)]
  const audio = playing = new Audio(previous.url)
  function finish(){
    if(playing!==audio) return
    stopMusic()
    busy=false
    dana.className=''
    update()
  }
  audio.onplaying=()=>{
    if(playing!==audio) return
    const item={texas:"Cowboy hat",drake:"Santa hat",campagnola:"Dress",piano:"Dress"}[previous.file.split(".")[0]]
    if(item) earn(item)
  }
  audio.onended=finish
  audio.onerror=finish
  audio.play().catch(finish)
}

function playEffect(isCoffee){
  const pool = isCoffee ? coffeeSounds : sleepSounds
  if(!pool.length) return
  const choices = isCoffee && pool.length>1 ? pool.filter(c=>c!==lastCoffee) : pool
  const clip = choices[Math.floor(Math.random()*choices.length)]
  if(isCoffee) lastCoffee=clip
  const audio = playing = new Audio(clip.url)
  const release = ()=>{ if(playing===audio) playing=null }
  audio.onended=release
  audio.play().catch(release)
}
function cooldown(button, duration){
  const start = performance.now()
  button.disabled = true
  button.classList.add('cooling')
  function sweep(){
    const elapsed = performance.now()-start
    if(elapsed>=duration){
      button.disabled=false
      button.classList.remove('cooling')
      button.style.removeProperty('--sweep')
      return
    }
    button.style.setProperty('--sweep',elapsed/duration+'turn')
    requestAnimationFrame(sweep)
  }
  sweep()
}
actions.forEach((button,i)=>{
  button.onclick = ()=>{
    if(button.disabled) return
    cooldown(button,[2000,10000,5000][i])
    earn("Glasses")
    if(i===1) return playDance()
    react(moves[i],i===0 && state.values[0]>90?'I can hear colors.':lines[i],i)
    playEffect(i===0)
  }
})
