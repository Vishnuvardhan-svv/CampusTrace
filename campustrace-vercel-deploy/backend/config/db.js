const mongoose = require('mongoose');
let connectionPromise;
async function connectDB(uri) {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!uri) throw new Error('MONGODB_URI environment variable is missing');
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(uri).catch(err => { connectionPromise = null; throw err; });
  }
  await connectionPromise;
  return mongoose.connection;
}
module.exports = connectDB;
