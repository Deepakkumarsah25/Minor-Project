require("dotenv").config();

const express = require("express");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const path = require("path");
const connectDB = require("./config/db");

const app = express();

async function startServer() {
  try {
    // Connect to MongoDB first
    await connectDB();

    // Important for Render
    app.set("trust proxy", 1);

    // Middleware
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    // Session configuration
    app.use(
      session({
        secret: process.env.SESSION_SECRET || "skillzup-secret-key",
        resave: false,
        saveUninitialized: false,
        store: MongoStore.create({
          mongoUrl: process.env.MONGODB_URI,
          ttl: 24 * 60 * 60,
        }),
        cookie: {
          maxAge: 24 * 60 * 60 * 1000,
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
        },
      })
    );

    // Make session available in views
    app.use((req, res, next) => {
      res.locals.user = req.session.user || null;
      res.locals.admin = req.session.admin || null;
      next();
    });

    // View engine
    app.set("view engine", "ejs");
    app.set("views", path.join(__dirname, "views"));

    // Static files
    app.use(express.static(path.join(__dirname, "public")));
    app.use("/uploads", express.static(path.join(__dirname, "public/uploads")));

    app.use((req, res, next) => {
      res.locals.currentPath = req.path;
      next();
    });

    // Routes
    app.use("/", require("./routes/auth.routes"));
    app.use("/user", require("./routes/user.routes"));
    app.use("/course", require("./routes/course.routes"));
    app.use("/payment", require("./routes/payment.routes"));
    app.use("/admin", require("./routes/admin.routes"));

    // Home redirect
    app.get("/", (req, res) => {
      res.redirect("/user");
    });

    // 404 handler
    app.use((req, res) => {
      res.status(404).render("common/404", {
        title: "Page Not Found",
      });
    });

    // Error handler
    app.use((err, req, res, next) => {
      console.error(err.stack);
      res.status(500).render("common/error", {
        title: "Error",
        message: "Something went wrong!",
      });
    });

    const PORT = process.env.PORT || 3000;
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Educational Tech server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server start error:", error);
    process.exit(1);
  }
}

startServer();