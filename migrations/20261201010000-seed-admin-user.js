// Seeds a test admin user. Idempotent: creates the user only if it does not exist yet.
module.exports = {
  async up(db) {
    await db.collection('users').updateOne(
      { email: 'admin@example.com' },
      {
        $setOnInsert: {
          email: 'admin@example.com',
          name: 'Admin',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
      { upsert: true },
    );
  },

  async down(db) {
    await db.collection('users').deleteOne({ email: 'admin@example.com' });
  },
};
