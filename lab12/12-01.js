const http = require('http')
const fs = require('fs')
const path = require('path')
const url = require('url')
const { randomInt } = require('crypto')
const RPC = require('rpc-websockets').Server

const json_path = 'student_list.json'
const backup_folder = 'backup'
const http_port = 5000
const rpc_port = 3000

if (!fs.existsSync(backup_folder)) fs.mkdirSync(backup_folder)

const rpc = new RPC({ port: rpc_port, host: 'localhost' })
rpc.event('notification')

function send_notification(msg) {
    const n = { id: randomInt(1000), msg, ts: Date.now() }
    rpc.emit('notification', n)
}

function json_err(message) {
    return JSON.stringify({ error: 1, message })
}

function current_stamp() {
    const d = new Date()
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const D = String(d.getDate(), '0')
    const H = String(d.getHours(), '0')
    const M = String(d.getMinutes(), '0')
    const S = String(d.getSeconds(), '0')
    return `${y}${m}${D}${H}${M}${S}`
}

fs.watch(path.join(__dirname, backup_folder), (e, f) => {
    if (f) send_notification(`backup changed file:${f} event:${e}`)
})

fs.watch(path.join(__dirname, json_path), (e, f) => {
    if (f) send_notification(`studentlist changed file:${f} event:${e}`)
})

const server = http.createServer(async (req, res) => {
    const parsed = url.parse(req.url, true)
    const pathname = parsed.pathname
    const method = req.method

    let body = ''
    req.on('data', c => body += c.toString())
    req.on('end', async () => {
        res.setHeader('Content-Type', 'application/json')

        try {
            if (method === 'GET' && pathname === '/') {
                if (!fs.existsSync(json_path)) {
                    res.statusCode = 200
                    res.end('[]')
                    return
                }
                const text = await fs.promises.readFile(json_path, 'utf8')
                res.statusCode = 200
                res.end(text)
                return
            }

            if (method === 'GET' && pathname.startsWith('/') && pathname !== '/backup') {
                const id = pathname.slice(1)
                if (!fs.existsSync(json_path)) {
                    res.statusCode = 404
                    res.end(json_err(`student with id ${id} not found`))
                    return
                }
                const t = await fs.promises.readFile(json_path)
                const students = JSON.parse(t)
                const s = students.find(x => String(x.id) === id)
                if (!s) {
                    res.statusCode = 404
                    res.end(json_err(`student with id ${id} not found`))
                    return
                }
                res.statusCode = 200
                res.end(JSON.stringify(s))
                return
            }

            if (method === 'POST' && pathname === '/') {
                if (!body) {
                    res.statusCode = 400
                    res.end(json_err('empty body'))
                    return
                }
                let st
                try { st = JSON.parse(body) }
                catch (e) {
                    res.statusCode = 400
                    res.end(json_err('invalid json'))
                    return
                }
                if (!st.id || !st.name || !st.bday || !st.speciality) {
                    res.statusCode = 400
                    res.end(json_err('wrong student structure'))
                    return
                }
                let list = []
                if (fs.existsSync(json_path)) {
                    list = JSON.parse(await fs.promises.readFile(json_path))
                }
                const dup = list.find(x => String(x.id) === String(st.id))
                if (dup) {
                    res.statusCode = 400
                    res.end(json_err(`student with id ${st.id} exists`))
                    return
                }
                list.push(st)
                await fs.promises.writeFile(json_path, JSON.stringify(list, null, 2))
                res.statusCode = 201
                res.end(JSON.stringify(st))
                return
            }

            if (method === 'PUT' && pathname === '/') {
                if (!body) {
                    res.statusCode = 400
                    res.end(json_err('empty body'))
                    return
                }
                let st
                try { st = JSON.parse(body) }
                catch (e) {
                    res.statusCode = 400
                    res.end(json_err('invalid json'))
                    return
                }
                if (!fs.existsSync(json_path)) {
                    res.statusCode = 404
                    res.end(json_err('no students file'))
                    return
                }
                const list = JSON.parse(await fs.promises.readFile(json_path))
                const idx = list.findIndex(x => String(x.id) === String(st.id))
                if (idx === -1) {
                    res.statusCode = 404
                    res.end(json_err(`no student with id ${st.id}`))
                    return
                }
                list[idx] = st
                await fs.promises.writeFile(json_path, JSON.stringify(list, null, 2))
                res.statusCode = 200
                res.end(JSON.stringify(st))
                return
            }

            if (method === 'DELETE' && pathname.startsWith('/backup/')) {
                const d = pathname.split('/backup/')[1]
                if (!d || d.length !== 8) {
                    res.statusCode = 400
                    res.end(json_err('invalid date'))
                    return
                }
                const files = await fs.promises.readdir(backup_folder)
                let count = 0
                for (const f of files) {
                    const file_date = f.split('_')[0].substring(0, 8)
                    if (file_date < d) {
                        await fs.promises.unlink(path.join(backup_folder, f))
                        count++
                    }
                }
                res.statusCode = 200
                res.end(JSON.stringify({ deleted: count }))
                return
            }

            if (method === 'GET' && pathname === '/backup') {
                const files = await fs.promises.readdir(backup_folder)
                const out = files.map(f => ({ name: f, date: f.split('_')[0] }))
                res.statusCode = 200
                res.end(JSON.stringify(out))
                return
            }

            if (method === 'POST' && pathname === '/backup') {
                if (!fs.existsSync(json_path)) {
                    res.statusCode = 404
                    res.end(json_err('students file missing'))
                    return
                }
                setTimeout(async () => {
                    try {
                        const stamp = current_stamp()
                        const name = `${stamp}_${path.basename(json_path)}`
                        const data = await fs.promises.readFile(json_path)
                        await fs.promises.writeFile(path.join(backup_folder, name), data)
                        res.statusCode = 201
                        res.end(JSON.stringify({ msg: 'backup created', name }))
                    } catch {
                        res.statusCode = 500
                        res.end(json_err('backup error'))
                    }
                }, 2000)
                return
            }

            if (method === 'DELETE' && pathname.startsWith('/') && pathname !== '/backup') {
                const id = pathname.slice(1)
                if (!fs.existsSync(json_path)) {
                    res.statusCode = 404
                    res.end(json_err(`student with id ${id} not found`))
                    return
                }
                const list = JSON.parse(await fs.promises.readFile(json_path))
                const idx = list.findIndex(x => String(x.id) === id)
                if (idx === -1) {
                    res.statusCode = 404
                    res.end(json_err(`student with id ${id} not found`))
                    return
                }
                const deleted = list.splice(idx, 1)[0]
                await fs.promises.writeFile(json_path, JSON.stringify(list, null, 2))
                res.statusCode = 200
                res.end(JSON.stringify(deleted))
                return
            }

            res.statusCode = 404
            res.end(json_err('not found'))
        }
        catch {
            res.statusCode = 500
            res.end(json_err('server error'))
        }
    })
})

server.listen(http_port)
