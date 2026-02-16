import {createClient} from 'redis'

const client = await createClient() 
    .on("error", (err) => {
      console.log(`Error: ${err}`)  
    })
    .connect()

console.time();

await client.set('incr', 0);
for (let i = 0; i < 10000; i++) {
    await client.incr('incr');
}
console.timeEnd();

console.time();
for (let i = 0; i < 10000; i++) {
    await client.decr('incr');
}
console.timeEnd();

await client.quit();