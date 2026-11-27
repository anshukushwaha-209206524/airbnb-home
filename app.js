
const dns = require("node:dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]);

const path = require("path");
require("dotenv").config();

const express = require("express");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;

const storeRouter = require("./routes/storeRouter");
const hostRouter = require("./routes/hostRouter");
const authRouter = require("./routes/authRouter");
const rootDir = require("./utils/pathUtil");
const errorsController = require("./controllers/errors");

const { default: mongoose } = require("mongoose");

const app = express();

const PORT = 2802;

const DB_USERNAME = process.env.DB_USERNAME;
const DB_PASSWORD = process.env.DB_PASSWORD;

if (!DB_USERNAME || !DB_PASSWORD || !process.env.SESSION_SECRET) {
  throw new Error("Database credentials or SESSION_SECRET missing in .env");
}

const DB_PATH = `mongodb+srv://${encodeURIComponent(DB_USERNAME)}:${encodeURIComponent(DB_PASSWORD)}@cluster0.pu7yyji.mongodb.net/airbnb?retryWrites=true&w=majority`;

// EJS configuration
app.set("view engine", "ejs");
app.set("views", "views");

// Body parser
app.use(express.urlencoded({ extended: true }));

// Static files
app.use(express.static(path.join(rootDir, "public")));

// MongoDB session store
const store = new MongoStore({
  mongoUrl: DB_PATH,
  collectionName: "sessions",
  ttl: 24 * 60 * 60
});

store.on("error", (error) => {
  console.log("Session store error:", error);
});

// Session middleware
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: store,
    cookie: {
      maxAge: 24 * 60 * 60 * 1000,
      httpOnly: true
    }
  })
);

// Login status and user middleware
app.use((req, res, next) => {

  req.isLoggedIn = req.session.isLoggedIn || false;

  // Make login status available in EJS
  res.locals.isLoggedIn = req.isLoggedIn;

  // Make user details available in EJS
  res.locals.user = req.session.user || null;

  next();
});

// Authentication routes
app.use(authRouter);

// Store routes
app.use(storeRouter);

// Protect host routes
app.use("/host", (req, res, next) => {

  // Check login
  if (!req.isLoggedIn) {
    return res.redirect("/login");
  }

  // Check user type
  if (!req.session.user || req.session.user.userType !== "host") {
    return res.redirect("/homes");
  }

  next();
});

// Host routes
app.use("/host", hostRouter);

// Error handling
app.use(errorsController.pageNotFound);

// Connect MongoDB and start server
mongoose.connect(DB_PATH)
  .then(() => {
    console.log("Connected to MongoDB");

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.log("Error while connecting to MongoDB:", err);
  });
