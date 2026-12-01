// Creates a unique index on users.email.
// Mongoose autoIndex is disabled in the app, so indexes are owned by migrations.
module.exports = {
  async up(db) {
    await db
      .collection('users')
      .createIndex({ email: 1 }, { unique: true, name: 'email_1' });
  },

  async down(db) {
    await db.collection('users').dropIndex('email_1');
  },
};
