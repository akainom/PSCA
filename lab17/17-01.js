import {createClient} from 'redis'

const client = await createClient() 
    .on("error", (err) => {
      console.log(`Error: ${err}`)  
    })
    .connect()

await client.set("ключ", "значение");
let значение = await client.get("ключ");
console.log(значение);
await client.quit();