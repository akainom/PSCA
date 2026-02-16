import {createClient} from 'redis'

const client = await createClient() 
    .on("error", (err) => {
      console.log(`Error: ${err}`)  
    })
    .connect()

console.time();
for (let i = 0; i < 10000; i++) {
    await client.set(`ключ${i}`, "значение");
}
console.timeEnd();

console.time();
for (let i = 0; i < 10000; i++) {
    await client.get(`ключ${i}`);
}
console.timeEnd();

console.time();
for (let i = 0; i < 10000; i++) {
    await client.del(`ключ${i}`);
}
console.timeEnd();

await client.quit();