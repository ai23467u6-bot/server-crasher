const mineflayer = require('mineflayer')
const mcData = require('minecraft-data')

function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)) }

const bot = mineflayer.createBot({
  host: 'sl.extremecraft.net',
  port: 25565,
  username: 'pkkkdlddy',
  auth: 'offline',
  version: '1.13',
  transport: 'websocket'
})

bot.on('message', (message, position, jsonMsg) => {
  const text = message.toString()
  if (!text.includes(bot.username)) return
  console.log('Chat message:', text)
})

bot.on('windowOpen', (window) => {
  console.log('windowOpen event:', window.title, window.id, window.type)
})

let spawnCount = 0
let usedRtp = false

bot.on('spawn', () => {
  spawnCount++
  console.log(`Spawn #${spawnCount}`)

  if (spawnCount === 1) {
    bot.chat('/register mommy mommy')
    console.log('Sent /register mommy mommy command.')

    // First spawn: send /server to get to the server selector
    setTimeout(async () => {
      bot.chat('/server')
      console.log('Sent /server command.')

      // Wait for GUI to open, then click diamond pickaxe
      const data = mcData(bot.version)
      const pickId = data.itemsByName && data.itemsByName.diamond_pickaxe && data.itemsByName.diamond_pickaxe.id

      const window = await new Promise((resolve) => {
        let resolved = false
        const timeout = setTimeout(() => { if (!resolved) { resolved = true; bot.removeListener('windowOpen', onOpen); resolve(null) } }, 4000)
        function onOpen(win) { if (!resolved) { resolved = true; clearTimeout(timeout); bot.removeListener('windowOpen', onOpen); resolve(win) } }
        bot.on('windowOpen', onOpen)
      })

      if (!window) {
        console.log('No GUI opened after /server command')
        return
      }

      // Click the diamond pickaxe (Survival)
      for (let i = 0; i < window.slots.length; i++) {
        const slot = window.slots[i]
        if (!slot) continue
        if (pickId && slot.type === pickId) {
          try {
            await bot.clickWindow(i, 0, 0)
            console.log('Clicked diamond pickaxe (Survival) at slot', i)
            return
          } catch (e) {
            console.log('clickWindow error:', e && e.message ? e.message : e)
          }
        }
      }
      console.log('Diamond pickaxe not found in window')
    }, 4500)
  } else if (spawnCount === 2) {
    // Second spawn: on the Survival server, send /tpa directly
    setTimeout(() => {
      bot.chat('/tpa darkness5146')
      console.log('Sent /tpa darkness5146 request.')

      // Start attacking and following darkness5146 with slower cooldown
      const attackInterval = setInterval(() => {
        const target = Object.values(bot.players).find(p => p.username === 'darkness5146')
        if (target && target.entity) {
          bot.attack(target.entity)
          console.log('Attacking darkness5146')
          
          // Follow the target
          bot.lookAt(target.entity.position.offset(0, target.entity.height, 0))
        }
      }, 1000)
    }, 4000)
  }
})

bot.on('error', (err) => console.log('Error encountered:', err))
bot.on('kicked', (reason) => console.log('Kicked from server:', reason))
