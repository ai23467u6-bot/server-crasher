const mineflayer = require('mineflayer')

const bot = mineflayer.createBot({
  host: 'localhost',       
  port: 55123,             
  username: 'CrackedBot',  
  auth: 'offline',         
  version: '1.20.1'        
})

bot.on('spawn', () => {
  console.log('The bot has successfully joined your world!')
  bot.chat('Hello everyone! I am a bot.')
})

bot.on('error', (err) => console.log('Error:', err))
bot.on('kicked', (reason) => console.log('Kicked for:', reason))
