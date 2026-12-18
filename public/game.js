let blushTimer
const dana = document.querySelector('#dana')
const bubble = document.querySelector('#bubble')
let bubbleTimer
let lastSpeech = -Infinity
let nextReminder = Date.now() + 60000

function speak(line, reminder = false){
  const now = Date.now()
  if (document.hidden || document.querySelector('dialog[open]')) return
  if (reminder && now < nextReminder) return
  if (now - lastSpeech < 12000) return
  lastSpeech = now
  nextReminder = now + 90000
  bubble.textContent = line
  bubble.classList.add('visible')
  bubbleTimer = setTimeout(()=>bubble.classList.remove('visible'), 2500)
}
const card = document.querySelector('dialog')
const bars = [...document.querySelectorAll('progress')]
let state = {values:[48,82,65], time:Date.now()}
try { state = JSON.parse(localStorage.dana1) || state } catch {}
let busy = false, timer, stopWalk, position = 0

function update(index = -1) {
  const now = Date.now()
  const minutes = Math.max(0, now - state.time) / 60000
  state.time = now
  state.values = state.values.map((value,i) => {
    const remaining = Math.max(0,value - minutes * 1.25 / [3,6,5][i])
    bars[i].value = Math.min(100,remaining + (i === index ? 35 : 0))
    return bars[i].value
  })
  try { localStorage.dana1 = JSON.stringify(state) } catch {}
  if (state.values.every(v=>v===0) || state.values.every(v=>Math.round(v)===100)) earn("Bella")
  if (index === 1 && state.values[1] === 100) {
    clearTimeout(blushTimer)
    document.body.classList.add("rosy")
    blushTimer = setTimeout(()=>document.body.classList.remove("rosy"),2000)
  }
  const sleeping = !busy && state.values[0] <= 20 && state.values[2] <= 20
  dana.toggleAttribute("data-sleeping", sleeping)
  if (sleeping) {
    if (!dana.classList.contains("nap")) {
      clearTimeout(stopWalk)
      dana.style.left = parseFloat(getComputedStyle(dana).left) / dana.parentElement.clientWidth * 100 + "%"
      dana.className = "nap"
    }
    speak("Zzz… 💤", true)
    return
  }
  if (!busy) dana.classList.remove("nap")
  if (!busy) {
    const lowest = state.values.indexOf(Math.min(...state.values))
    if (state.values[lowest] < 35) {
      speak(["Coffee would be cute.", "Dance break?", "Five more minutes…"][lowest], true)
    }
  }
}
function react(animation, line, index, duration = 3000) {
  stopMusic()
  clearTimeout(petTimer)
  bella.className = ""
  clearTimeout(timer)
  clearTimeout(stopWalk)
  busy = true
  const x = getComputedStyle(dana).left
  dana.style.left = parseFloat(x) / dana.parentElement.clientWidth * 100 + '%'
  dana.className = animation
  clearTimeout(bubbleTimer)
  bubble.classList.remove("visible")
  if (line && Math.random() < 0.4) speak(line)
  update(index)
  if (index===0 && state.values[0]===100) earn("Cowboy hat")
  timer = setTimeout(() => {
    busy = false
    dana.className = ''
    update()
  }, duration)
}
const moves = ['sip','dance','nap']
const lines = ['Oh, I’m a person again.', 'This is my song! ♫', 'Zzz…']
dana.onclick = () => react('dance','Hey, you! ♥',1,500)
setInterval(() => {
  if (busy || dana.hasAttribute("data-sleeping") || document.querySelector("dialog[open]") || document.hidden) return
  dana.className = 'walk'
  dana.style.left = [28,68,50,72,32,50][position++ % 6] + '%'
  stopWalk = setTimeout(() => dana.className = '',2000)
},6000)
setInterval(update,15000)
document.addEventListener('visibilitychange', () => update())
