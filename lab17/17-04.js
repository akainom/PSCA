import {createClient} from 'redis'

const client = await createClient() 
    .on("error", (err) => {
      console.log(`Error: ${err}`)  
    })
    .connect()

console.time();

for (let i = 0; i < 10000; i++) {
    await client.hSet('hash_set',
        `key${i}`,
        JSON.stringify({id: i, val: `val ${i}`}))
}

console.timeEnd();

console.time();
for (let i = 0; i < 10000; i++) {
    await client.hGet('hash_set',
        `key${i}`
        )
}
console.timeEnd();

await client.quit();