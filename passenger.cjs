// Точка входа для Passenger (Beget): он грузит CommonJS-файл, а Next.js запускаем
// через собственный HTTP-сервер в продакшен-режиме (после `npm run build`).
const { createServer } = require('node:http')
const next = require('next')

const port = Number(process.env.PORT || 3000)
const hostname = process.env.HOSTNAME || '0.0.0.0'
const app = next({ dev: false, dir: __dirname, hostname, port })
const handle = app.getRequestHandler()

app.prepare()
    .then(() => {
        createServer((req, res) => handle(req, res)).listen(port, () => {
            console.log(`Next.js сервер запущен: http://localhost:${port}`)
        })
    })
    .catch((err) => {
        console.error(err)
        process.exit(1)
    })
