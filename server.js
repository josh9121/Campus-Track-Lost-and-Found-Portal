// // Load environment variables FIRST
// require('dotenv').config();

// const express = require('express');
// const mongoose = require('mongoose');
// const path = require('path');

// const User = require('./models/User');

// const app = express();

// const PORT = process.env.PORT || 5000;
// const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/campus_portal";

// // Middleware
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));
// app.use(express.static("public"));

// /* ================================
//    REGISTER ROUTE
// ================================ */
// app.post("/register", async (req, res) => {
//     try {

//         const { name, email, password, confirmPassword, role } = req.body;

//         // Check if all fields are present
//         if (!name || !email || !password || !confirmPassword || !role) {
//             return res.status(400).json({
//                 message: "All fields are required."
//             });
//         }

//         // Check email format
//         if (!/^[a-zA-Z0-9._%+-]+@university\.edu$/.test(email)) {
//             return res.status(400).json({
//                 message: "Only @university.edu emails are allowed."
//             });
//         }

//         // Check password match
//         if (password !== confirmPassword) {
//             return res.status(400).json({
//                 message: "Passwords do not match."
//             });
//         }

//         // Check if user already exists
//         const existingUser = await User.findOne({ email });
//         if (existingUser) {
//             return res.status(400).json({
//                 message: "User already exists."
//             });
//         }

//         // Create new user
//         const newUser = new User({
//             name,
//             email,
//             password,
//             role,
//             verified: false
//         });

//         await newUser.save();

//         res.status(201).json({
//             message: "Registration successful. Waiting for admin approval."
//         });

//     } catch (error) {
//         console.error(error);
//         res.status(500).json({
//             message: "Server error"
//         });
//     }
// });


// /* ================================
//    LOGIN ROUTE
// ================================ */
// app.post("/login", async (req, res) => {
//     try {
//         const { email, password } = req.body;

//         const user = await User.findOne({ email });

//         if (!user) {
//             return res.status(400).json({
//                 message: "User not found."
//             });
//         }

//         // 🚫 Block unverified users
//         if (!user.verified) {
//             return res.status(403).json({
//                 message: "Account pending admin verification."
//             });
//         }

//         if (user.password !== password) {
//             return res.status(400).json({
//                 message: "Invalid password."
//             });
//         }

//         res.json({
//             message: "Login successful",
//             role: user.role
//         });

//     } catch (error) {
//         res.status(500).json({ message: error.message });
//     }
// });

// /* ================================
//    ADMIN: VIEW UNVERIFIED USERS
// ================================ */
// app.get("/admin/unverified", async (req, res) => {
//     const users = await User.find({ verified: false });
//     res.json(users);
// });

// /* ================================
//    ADMIN: APPROVE USER
// ================================ */
// app.post("/admin/approve/:id", async (req, res) => {
//     await User.findByIdAndUpdate(req.params.id, {
//         verified: true
//     });

//     res.json({ message: "User approved successfully." });
// });

// /* ================================
//    DATABASE CONNECTION
// ================================ */
// mongoose.connect(MONGO_URI)
//   .then(() => {
//     console.log("MongoDB Connected");
//     app.listen(PORT, () => {
//       console.log(`Server running on port ${PORT}`);
//     });
//   })
//   .catch((err) => {
//     console.error("MongoDB Connection Error:", err);
//   });



// const express = require("express");
// const mongoose = require("mongoose");
// const jwt = require("jsonwebtoken");
// const bcrypt = require("bcryptjs");
// require("dotenv").config();

// const app = express();
// app.use(express.static("public"));
// app.use(express.urlencoded({ extended: true }));
// const User = require("./models/User");

// // ================= REGISTER =================

// app.post("/register", async (req, res) => {
//     try {
//         const { name, email, password, confirmPassword, role } = req.body;

//         if (!name || !email || !password || !confirmPassword || !role) {
//             return res.status(400).json({ message: "All fields required" });
//         }

//         if (!/^[a-zA-Z0-9._%+-]+@university\.edu$/.test(email)) {
//             return res.status(400).json({ message: "Only @university.edu allowed" });
//         }

//         if (password !== confirmPassword) {
//             return res.status(400).json({ message: "Passwords do not match" });
//         }

//         const existingUser = await User.findOne({ email });
//         if (existingUser) {
//             return res.status(400).json({ message: "User already exists" });
//         }

//         const hashedPassword = await bcrypt.hash(password, 10);

//         const newUser = new User({
//             name,
//             email,
//             password: hashedPassword,
//             role,
//             verified: false
//         });

//         await newUser.save();

//         res.status(201).json({
//             message: "Registered successfully. Waiting for admin approval."
//         });

//     } catch (error) {
//         res.status(500).json({ message: "Server error" });
//     }
// });

// // ================= LOGIN =================

// app.post("/login", async (req, res) => {
//     try {
//         const { email, password } = req.body;

//         const user = await User.findOne({ email });
//         if (!user) {
//             return res.status(400).json({ message: "User not found" });
//         }

//         const isMatch = await bcrypt.compare(password, user.password);
//         if (!isMatch) {
//             return res.status(400).json({ message: "Invalid password" });
//         }

//         if (!user.verified) {
//             return res.status(403).json({
//                 message: "Waiting for admin approval"
//             });
//         }

//         const token = jwt.sign(
//             { id: user._id, role: user.role },
//             process.env.JWT_SECRET,
//             { expiresIn: "1h" }
//         );

//         res.json({
//             message: "Login successful",
//             token,
//             role: user.role
//         });

//     } catch (error) {
//         res.status(500).json({ message: "Server error" });
//     }
// });

// // ================= AUTH MIDDLEWARE =================

// function authenticateToken(req, res, next) {
//     const token = req.headers["authorization"];

//     if (!token) {
//         return res.status(401).json({ message: "Access denied" });
//     }

//     try {
//         const verified = jwt.verify(token, process.env.JWT_SECRET);
//         req.user = verified;
//         next();
//     } catch (error) {
//         res.status(400).json({ message: "Invalid token" });
//     }
// }
// function authorizeRole(role) {
//     return (req, res, next) => {
//         if (req.user.role !== role) {
//             return res.status(403).json({ message: "Forbidden" });
//         }
//         next();
//     };
// }
// app.get("/student-dashboard",
//     authenticateToken,
//     authorizeRole("student"),
//     (req, res) => {
//         res.json({ message: "Welcome Student Dashboard" });
//     }
// );
// app.get("/admin-dashboard",
//     authenticateToken,
//     authorizeRole("admin"),
//     (req, res) => {
//         res.json({ message: "Welcome Admin Dashboard" });
//     }
// );
// app.get("/pending-users",
//     authenticateToken,
//     authorizeRole("admin"),
//     async (req, res) => {
//         const users = await User.find({ verified: false });
//         res.json(users);
//     }
// );
// app.put("/approve/:id",
//     authenticateToken,
//     authorizeRole("admin"),
//     async (req, res) => {
//         await User.findByIdAndUpdate(req.params.id, { verified: true });
//         res.json({ message: "User approved successfully" });
//     }
// );
// const PORT = 5000;

// // app.listen(PORT, () => {
// //     console.log(`Server running on port ${PORT}`);
// // });
// mongoose.connect(process.env.MONGO_URI)
//   .then(() => {
//     console.log("MongoDB Connected");
//     app.listen(PORT, () => {
//       console.log(`Server running on port ${PORT}`);
//     });
//   })
//   .catch((err) => {
//     console.error("MongoDB Connection Error:", err);
//   });










// ================= IMPORTS =================
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const path = require("path");
const fs = require("fs");
const app = express();

// ================= MIDDLEWARE =================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend files (IMPORTANT)
app.use(express.static(path.join(__dirname, "public")));

// ================= DATABASE CONNECTION =================

// Fallback if .env fails
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/campus_portal";

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// ================= USER MODEL =================
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: {
    type: String,
    enum: ["student", "admin"],
  },
  verified: {
    type: Boolean,
    default: false,
  },
});

const User = mongoose.model("User", userSchema);

// ================= REGISTER =================
app.post("/register", async (req, res) => {
  try {
    const { name, email, password, confirmPassword, role } = req.body;

    if (!name || !email || !password || !confirmPassword || !role) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Email domain validation
    if (!/^[a-zA-Z0-9._%+-]+@university\.edu$/.test(email)) {
      return res
        .status(400)
        .json({ message: "Only @university.edu emails allowed" });
    }

    // Password match check
    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role,
      verified: role === "admin" ? true : false
    });

    await newUser.save();

    // 🔥 If admin → auto login + redirect support
    if (role === "admin") {

      const token = jwt.sign(
        { id: newUser._id, role: newUser.role },
        process.env.JWT_SECRET || "fallback_secret",
        { expiresIn: "1h" }
      );

      return res.status(201).json({
        message: "Admin registered successfully",
        token,
        role: newUser.role
      });
    }

    // 🎓 If student → wait for approval
    res.status(201).json({
      message: "Registration successful. Waiting for admin approval."
    });

  } catch (error) {
    console.error("REGISTER ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
});


// ================= LOGIN =================
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    if (!user.verified) {
      return res
        .status(403)
        .json({ message: "Waiting for admin approval" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || "fallback_secret",
      { expiresIn: "1h" }
    );

    res.json({
      message: "Login successful",
      token,
      role: user.role,
      userId: user._id,
      name: user.name
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
  // localStorage.setItem("userId", result.userId);
  // localStorage.setItem("userName", result.name);
  // localStorage.setItem("role", result.role);

});

// ================= AUTH MIDDLEWARE =================
function authenticateToken(req, res, next) {
  const token = req.headers["authorization"];
  if (!token) return res.status(401).json({ message: "Access denied" });

  try {
    const verified = jwt.verify(
      token,
      process.env.JWT_SECRET || "fallback_secret"
    );
    req.user = verified;
    next();
  } catch (error) {
    res.status(400).json({ message: "Invalid token" });
  }
}

// ================= ROLE AUTH =================
function authorizeRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({ message: "Forbidden" });
    }
    next();
  };
}

// ================= ADMIN APPROVAL =================
app.get(
  "/pending-users",
  authenticateToken,
  authorizeRole("admin"),
  async (req, res) => {
    const users = await User.find({ verified: false });
    res.json(users);
  }
);

app.put(
  "/approve/:id",
  authenticateToken,
  authorizeRole("admin"),
  async (req, res) => {
    await User.findByIdAndUpdate(req.params.id, { verified: true });
    res.json({ message: "User approved successfully" });
  }
);

// ================= SERVER =================
const PORT = 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});


const multer = require("multer");
// const path = require("path");

// Storage config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// Create uploads folder if not exists
// const fs = require("fs");
if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

// Item Schema
const itemSchema = new mongoose.Schema({
  type: { type: String, enum: ["lost", "found"] },
  itemName: String,
  category: String,
  description: String,
  date: Date,
  location: String,
  image: String,
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
});

const Item = mongoose.model("Item", itemSchema);

app.post("/report-lost", upload.single("image"), async (req, res) => {
  try {
    const { itemName, category, description, date, location } = req.body;

    const newItem = new Item({
      type: "lost",
      itemName,
      category,
      description,
      date,
      location,
      image: req.file ? req.file.filename : null,
    });

    await newItem.save();

    res.json({ message: "Lost item reported successfully" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/report-found", upload.single("image"), async (req, res) => {
  try {
    const { category, description, date, location } = req.body;

    const newItem = new Item({
      type: "found",
      category,
      description,
      date,
      location,
      image: req.file ? req.file.filename : null,
    });

    await newItem.save();

    res.json({ message: "Found item reported successfully" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

app.get("/view-reports", async (req, res) => {
  try {
    const items = await Item.find().sort({ date: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});
app.use("/uploads", express.static("uploads"));

function similarity(str1, str2) {
  const a = str1.toLowerCase();
  const b = str2.toLowerCase();

  let score = 0;

  if (a.includes(b) || b.includes(a)) score += 50;

  const wordsA = a.split(" ");
  const wordsB = b.split(" ");

  wordsA.forEach(word => {
    if (wordsB.includes(word)) score += 10;
  });

  return score;
}

app.get("/get-matches", async (req, res) => {
  const lostItems = await Item.find({ type: "lost" });
  const foundItems = await Item.find({ type: "found" });

  let matches = [];

  lostItems.forEach(lost => {
    foundItems.forEach(found => {

      if (lost.category.toLowerCase() === found.category.toLowerCase()){

        let score = similarity(lost.description, found.description);

        if (lost.location === found.location)
            score += 20; // location bonus

        if (score >= 40) {
          matches.push({
            lost,
            found,
            score
          });
        }
      }
    });
  });

  res.json(matches);
});

/// CHAT
// const mongoose = require("mongoose");

// ================= CHAT =================
// localStorage.setItem("itemId", "ITEM_ID_HERE");
// localStorage.setItem("receiverId", "OTHER_USER_ID");

const messageSchema = new mongoose.Schema({
  senderId: String,
  senderName: String,
  receiverId: String,
  receiverName: String,
  itemId: String,
  message: String,
  isBlocked: { type: Boolean, default: false }
}, { timestamps: true });

const Message = mongoose.model("Message", messageSchema);


// localStorage.setItem("userId", "USER_ID_HERE");
// localStorage.setItem("userName", "NAME_HERE");
// localStorage.setItem("itemId", "ITEM_ID_HERE");
// localStorage.setItem("receiverId", "OTHER_USER_ID");

// SEND MESSAGE
// app.post("/send-message", async (req, res) => {
//   try {
//     const { senderId, receiverId, itemId, message } = req.body;
//     console.log("Sending:", senderId, receiverId, message);
//     const sender = await User.findById(senderId);
//     const receiver = await User.findById(receiverId);
//     console.log("USER ID:", userId);
//     if (!sender || !receiver) {
//       return res.status(400).json({ message: "User not found" });
//     }

//     const newMsg = new Message({
//       senderId,
//       senderName: sender.name,
//       receiverId,
//       receiverName: receiver.name,
//       itemId,
//       message
//     });

//     await newMsg.save();

//     res.json({ message: "Message sent" });

//   } catch (err) {
//     res.status(500).json({ message: "Error sending message" });
//   }
//   console.log("userId:", userId);
//   console.log("itemId:", itemId);
//   console.log("receiverId:", receiverId);

// });

app.post("/send-message", async (req, res) => {
  try {
    let { senderId, receiverId, itemId, message } = req.body;

    // ✅ Mask sensitive data
    function maskSensitive(text) {
      return text
        .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[email hidden]")
        .replace(/\d{10}/g, "[phone hidden]");
    }

    // ✅ Bad words filter
    const badWords = ["stupid", "waste fellow"];
    function filterBadWords(text) {
      badWords.forEach(word => {
        const regex = new RegExp(word, "gi");
        text = text.replace(regex, "***");
      });
      return text;
    }

    // ✅ Apply filters
    message = maskSensitive(message);
    message = filterBadWords(message);

    const sender = await User.findById(senderId);
    const receiver = await User.findById(receiverId);

    if (!sender || !receiver) {
      return res.status(400).json({ message: "User not found" });
    }

    const newMsg = new Message({
      senderId,
      senderName: sender.name.toLowerCase(),
      receiverId,
      receiverName: receiver.name.toLowerCase(),
      itemId,
      message
    });

    await newMsg.save();

    res.json({ message: "Message sent" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error sending message" });
  }
});


// GET CHAT BY ITEM
app.get("/chat/:itemId", async (req, res) => {
  try {
    const messages = await Message.find({
      itemId: req.params.itemId
    }).sort({ createdAt: 1 });

    res.json(messages);

  } catch (err) {
    res.status(500).json({ message: "Error loading chat" });
  }
});

// ADMIN VIEW ALL CHATS
app.get("/admin/chats", async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: "Error loading admin chats" });
  }
});

// DELETE SINGLE MESSAGE
app.delete("/delete-message/:id", async (req, res) => {
  try {
    await Message.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting" });
  }
});

// DELETE FULL CHAT
app.delete("/delete-chat/:itemId", async (req, res) => {
  try {
    await Message.deleteMany({ itemId: req.params.itemId });
    res.json({ message: "Chat deleted" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting chat" });
  }
});


// console.log("Sending:", senderId, receiverId, message);

app.get("/chat/:itemId", async (req, res) => {
  try {
    const messages = await Message.find({
      itemId: req.params.itemId
    }).sort({ createdAt: 1 });

    res.json(messages);

  } catch (err) {
    res.status(500).json({ message: "Error loading chat" });
  }
});



// async function loadMessages() {
//   try {
//     const res = await fetch(`/chat/${itemId}`);
//     const data = await res.json();

//     console.log("Messages:", data); // 🔥 DEBUG

//     const container = document.getElementById("messages");
//     container.innerHTML = "";

//     data.forEach(msg => {
//       const side = msg.senderId == userId ? "right" : "left";
//       setInterval(loadMessages, 1000);
//       container.innerHTML += `
//         <div class="message ${side}">
//           <div class="bubble">
//             <div class="username">${msg.senderName}</div>
//             ${msg.message}
//           </div>
//         </div>
//       `;
//     });

//   } catch (err) {
//     console.error(err);
//   }
// }
// function maskSensitive(text) {
//   return text
//     .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[email hidden]")
//     .replace(/\d{10}/g, "[phone hidden]");
// }
// const cleanMessage = maskSensitive(message);
// // message: cleanMessage
// const badWords = ["stupid", "waste fellow"];

// function filterBadWords(text) {
//   badWords.forEach(word => {
//     const regex = new RegExp(word, "gi");
//     text = text.replace(regex, "***");
//   });
//   return text;
// }
// cleanMessage = filterBadWords(message);
// cleanMessage = maskSensitive(cleanMessage);
