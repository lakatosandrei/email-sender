// db/index.js
import knex from 'knex';

const db = knex({
  client: 'sqlite3',
  connection: { filename: './dev.sqlite3' },
  useNullAsDefault: true,
});

class DB {
  static async getEmails() {
    return db('emails').select('*').orderBy('created_at', 'desc');
  }

  static async addEmail(data) {
    return db('emails').insert(data);
  }
}

export default DB;
