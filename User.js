// const mongoose = require("mongoose");

// const userSchema = new mongoose.Schema({
//     name: String,
//     email: { type: String, unique: true },
//     password: String,
//     role: { type: String, enum: ["student","admin"] },
//     verified: { type: Boolean, default: false }
// });

// module.exports = mongoose.model("User", userSchema);


const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: String,

  role: {
    type: String,
    enum: ["student", "admin"],
    required: true
  },

  verified: {
    type: Boolean,
    default: false   // 👈 IMPORTANT: Flag unverified accounts
  }

}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
