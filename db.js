const mongoose = require("mongoose");

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

const userSchema = new mongoose.Schema({
  userId: String,
  points: { type: Number, default: 0 }
});

const User = mongoose.model("User", userSchema);

// Get or create user
async function getUser(id) {
  let user = await User.findOne({ userId: id });

  if (!user) {
    user = await User.create({ userId: id, points: 0 });
  }

  return user;
}

async function addPoints(id, amount) {
  await getUser(id);
  await User.updateOne(
    { userId: id },
    { $inc: { points: amount } }
  );
}

async function removePoints(id, amount) {
  await getUser(id);
  await User.updateOne(
    { userId: id },
    { $inc: { points: -amount } }
  );
}

async function getLeaderboard() {
  return await User.find().sort({ points: -1 }).limit(10);
}

module.exports = {
  getUser,
  addPoints,
  removePoints,
  getLeaderboard
};
