const ee = require('events');
const utils = require('util');

class dbe extends ee.EventEmitter {
    static id_counter;

    constructor() {
        super();

        this.table = [
            {id: 1, name: 'name1', bday: '26.10.2025'},
            {id: 2, name: 'name2', bday: '19.10.2025'},
            {id: 3, name: 'name3', bday: '12.10.2025'},
        ]

        this.id_counter = 3;
    }

    async select() {
        return this.table;
    }

    async insert(item) {
        if (Object.hasOwn(item, 'id')) {
            console.log('Warning! provided id would be ignored!');
        }
        if (!item.name || !item.bday) {
            throw new Error('insert: no name or bday provided.');
        }

        let id = ++this.id_counter;
        let to_insert = {id: id, name: item.name, bday: item.bday}
        
        if (Object.hasOwn(item, 'name') && Object.hasOwn(item, 'bday')) {
            this.table.push(to_insert);

            return to_insert;
        }
    }

    async update(new_item) {
        let previous = this.table.find(item => item.id == new_item.id);
        if (!previous) {
            throw new Error('update: invalid id.', {cause: 'invalid_id'});
        }

        else {
            if (new_item.name && new_item.bday) {
                Object.assign(previous, new_item);
                return previous;
            }
            else {
                throw new Error('update: invalid name or bday.', {cause: 'invalid data'});
            }
        }
    }

    async delete(id) {
        let delete_id = this.table.findIndex(item => item.id === id);
        if (delete_id == -1) {
            throw new Error('delete: invalid id.');
        }

        const deleted = this.table.splice(delete_id, 1)[0];

        return deleted;
    }

    async commit() {}
}

module.exports = dbe;