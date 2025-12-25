const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const passport = require("passport");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

app.set("view engine", "ejs");

/* SESSION */
app.use(
    session({
        secret: "passport_secret",
        resave: false,
        saveUninitialized: false
    })
);

/* PASSPORT */
require("./config/passport")(passport);
app.use(passport.initialize());
app.use(passport.session());

/* DATABASE */
mongoose.connect("mongodb+srv://blogproject:yash162204@cluster0.9trforq.mongodb.net/?appName=Cluster0")
    .then(() => console.log("✅ MongoDB Connected"))
    .catch(err => console.log(err.message));

/* ROUTES */
const blogRoutes = require("./routes/blogRoutes");
app.use("/", blogRoutes);

app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});
