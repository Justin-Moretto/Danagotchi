const dana = document.querySelector('#dana')
const bubble = document.querySelector('#bubble')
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
    const remaining = Math.max(0,value - minutes / [3,6,5][i])
    bars[i].value = Math.min(100,remaining + (i === index ? 35 : 0))
    return bars[i].value
  })
  try { localStorage.dana1 = JSON.stringify(state) } catch {}
  document.body.classList.toggle("rosy", Math.round(state.values[1]) === 100)
  const sleeping = !busy && state.values[0] <= 20 && state.values[2] <= 20
  dana.toggleAttribute("data-sleeping", sleeping)
  if (sleeping) {
    if (!dana.classList.contains("nap")) {
      clearTimeout(stopWalk)
      dana.style.left = parseFloat(getComputedStyle(dana).left) / dana.parentElement.clientWidth * 100 + "%"
      dana.className = "nap"
    }
    bubble.textContent = "Zzz… 💤"
    return
  }
  if (!busy) dana.classList.remove("nap")
  if (!busy) {
    const lowest = state.values.indexOf(Math.min(...state.values))
    bubble.textContent = state.values[lowest] < 55 ?
      ['Coffee would be cute.', 'Dance break?', 'Five more minutes…'][lowest] : 'Living my best life ♥'
  }
}
function react(animation, line, index) {
  stopMusic()
  clearTimeout(petTimer)
  bella.className = ""
  clearTimeout(timer)
  clearTimeout(stopWalk)
  busy = true
  const x = getComputedStyle(dana).left
  dana.style.left = parseFloat(x) / dana.parentElement.clientWidth * 100 + '%'
  dana.className = animation
  bubble.textContent = line
  update(index)
  timer = setTimeout(() => {
    busy = false
    dana.className = ''
    update()
  }, 3000)
}
const moves = ['sip','dance','nap']
const lines = ['Oh, I’m a person again.', 'This is my song! ♫', 'Zzz…']
document.querySelectorAll('nav button').forEach((button,i) => {
  button.onclick = () => react(moves[i], i === 0 && state.values[0] > 90 ?
    'I can hear colors.' : lines[i], i)
})
dana.onclick = () => react('dance','Hey, you! ♥',1)
setInterval(() => {
  if (busy || dana.hasAttribute("data-sleeping") || document.querySelector("dialog[open]") || document.hidden) return
  dana.className = 'walk'
  dana.style.left = [28,68,50,72,32,50][position++ % 6] + '%'
  stopWalk = setTimeout(() => dana.className = '',2000)
},6000)
update()
setInterval(update,15000)
document.addEventListener('visibilitychange', () => update())
