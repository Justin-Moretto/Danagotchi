const $ = selector => document.querySelector(selector)
const key = new URLSearchParams(location.hash.slice(1)).get('card') || ''
const headers = {'X-Card-Key':key}
const cover = {message:'You get the first slice and the last word.\nLove you, little sis. ♥'}
let pages = [cover], page = 0
const error = $('#error')
const sign = $('#sign')
function showPage(n){
  page = n
  $('#page p').textContent = pages[n].message
  $('#page strong').textContent = n ? '— '+pages[n].name : ''
  $('footer span').textContent = (n+1)+' / '+pages.length
  $('#prev').disabled = !n
  $('#next').disabled = n===pages.length-1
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
  showPage(0)
  $('#write').disabled = true
  try {
    const res = await fetch('/api/wishes',{headers})
    if(!res.ok) throw Error()
    pages = [cover,...await res.json()]
    showPage(0)
    $('#write').disabled = false
  } catch { error.textContent='Couldn’t load notes. Reopen the original invitation link.' }
}
$('#prev').onclick = ()=>showPage(page-1)
$('#next').onclick = ()=>showPage(page+1)
$('#write').onclick = ()=>writing(true)
$('#cancel').onclick = ()=>writing(false)
$('#wish').onclick = ()=>{card.close(); react('dance','Birthday wishes! ✨',1)}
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
    const res = await fetch('/api/wishes',{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(data)})
    if(!res.ok) throw Error()
    pages.push(await res.json())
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
if(state.look==="Soccer uniform") state.look="Jersey"
if(state.look==="Fancy dress") state.look="Dress"
const options = {hat:['None','Glasses','Cowboy hat','Santa hat'],look:['Casual','Jersey','Dress']}
function equip(){
  for(const id of ['hat','look']){
    const choice = state[id] || (id==='hat'?'Glasses':'Casual')
    dana.dataset[id] = mirror.dataset[id] = choice.split(' ')[0].toLowerCase()
    document.querySelectorAll('#'+id+' button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===choice))
  }
  bella.hidden = state.dog===false
  $('#dog').setAttribute('aria-pressed',!bella.hidden)
  $('#dog').textContent = bella.hidden?'🐶 Bella off':'🐶 Bella on'
  update()
}
for(const [id,choices] of Object.entries(options)){
  for(const choice of choices){
    const b = document.createElement('button')
    b.textContent = choice
    b.onclick = ()=>{state[id]=choice; equip()}
    $('#'+id).append(b)
  }
}
$('#dog').onclick = ()=>{state.dog=bella.hidden; equip()}
$('#closet').onclick = ()=>unlocks.showModal()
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
  react('approach walk','Come here, Bella!',-1)
  bella.style.left = left?'23%':'77%'
  dana.style.left = left?'42%':'58%'
  bella.className = left?'approach right':'approach'
  petTimer = setTimeout(()=>{
    dana.className = left?'pet flip':'pet'
    bella.classList.add('loved')
    bubble.textContent='Good girl, Bella! ♥'
    update(1)
  },750)
}

let playing, clips = [], track = 0
function stopMusic(){
  if(playing) playing.pause()
  playing = null
}
fetch('/api/music',{headers}).then(r=>r.ok?r.json():[]).then(async files=>{
  for(const file of files){
    const r = await fetch('/music/'+file,{headers})
    if(r.ok) clips.push(URL.createObjectURL(await r.blob()))
  }
}).catch(()=>{})
const dance = $('nav button:nth-child(2)')
dance.onclick = ()=>{
  react('dance',lines[1],1)
  if(!clips.length) return
  const audio = playing = new Audio(clips[track++ % clips.length])
  audio.play().catch(()=>{})
  clearTimeout(timer)
  const finish = ()=>{
    if(playing!==audio) return
    stopMusic()
    busy=false
    dana.className=''
    update()
  }
  audio.onended=finish
  timer=setTimeout(finish,10000)
}
