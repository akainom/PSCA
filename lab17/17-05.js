import {createClient} from 'redis'

const client = await createClient() 
    .on("error", (err) => {
      console.log(`createClient() error: ${err}`)  
    })
    .connect()

const publisher = await client.duplicate()
    .on("error", (err) => {
      console.log(`duplicate() error: ${err}`)  
    })
    .connect()

client.subscribe('channel', (msg) => {
    console.log(`[channel]: ${msg}`);
})

console.log('publisher wrote message')
publisher.publish('channel', 'сообщение');

setImmediate(async () => {
    await client.quit();
    await publisher.quit();
})