const Database = require("better-sqlite3");
const db = new Database("merit.db");

// Create table
db.prepare(`
CREATE TABLE IF NOT EXISTS users (
  user_id TEXT PRIMARY KEY,
  points INTEGER DEFAULT 0
)
`).run();

function getUser(id) {
  let user = db.prepare("SELECT * FROM users WHERE user_id = ?").get(id);

  if (!user) {
    db.prepare("INSERT INTO users (user_id, points) VALUES (?, 0)").run(id);
    user = db.prepare("SELECT * FROM users WHERE user_id = ?").get(id);
  }

  return user;
}

function addPoints(id, amount) {
  getUser(id);
  db.prepare("UPDATE users SET points = points + ? WHERE user_id = ?")
    .run(amount, id);
}

function removePoints(id, amount) {
  getUser(id);
  db.prepare("UPDATE users SET points = points - ? WHERE user_id = ?")
    .run(amount, id);
}

function getLeaderboard() {
  return db.prepare("SELECT * FROM users ORDER BY points DESC LIMIT 10").all();
}

module.exports = {
  getUser,
  addPoints,
  removePoints,
  getLeaderboard
};