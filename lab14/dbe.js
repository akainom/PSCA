const mssql = require('mssql');
const { EventEmitter } = require('events');

class dbe extends EventEmitter {
    constructor() {
        super();
        this.pool = null;
        this.initPool();
    }

    async initPool() {
        const config = {
            user: 'lab14dbuser',
            password: '12345',
            server: 'AKINOM',
            database: 'univercity',
            options: {
                trustServerCertificate: true
            },
            pool: {
                max: 10,
                min: 0,
                idleTimeoutMillis: 30000
            }
        };

        try {
            this.pool = new mssql.ConnectionPool(config);
            this.pool = await this.pool.connect();
            console.log('Пул соединений успешно создан и подключён');
        } catch (err) {
            console.error('Ошибка создания пула соединений:', err);
            throw err;
        }
    }

    async getConnection() {
        if (!this.pool) {
            throw new Error('Пул не инициализирован');
        }
        return this.pool.request();
    }

    async execute(sql, params = {}) {
        const request = await this.getConnection();

        for (const [key, value] of Object.entries(params)) {
            request.input(key, value);
        }

        try {
            const result = await request.query(sql);
            return {
                recordset: result.recordset || [],
                rowsAffected: result.rowsAffected ? result.rowsAffected[0] : 0
            };
        } catch (err) {
            throw err;
        }
    }

    async close() {
        if (this.pool) {
            await this.pool.close();
            this.pool = null;
            console.log('Пул соединений закрыт');
        }
    }
}

module.exports = dbe;