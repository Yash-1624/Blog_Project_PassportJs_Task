const express = require("express");
const router = express.Router();
const passport = require("passport");
const bcrypt = require("bcrypt");
const multer = require("multer");
const fs = require("fs");

const User = require("../models/User");
const Blog = require("../models/Blog");

/* AUTH CHECK */
function ensureAuth(req, res, next) {
    if (req.isAuthenticated()) return next();
    res.redirect("/login");
}

/* MULTER */
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, "uploads"),
    filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname)
});
const upload = multer({ storage });

/* LOGIN */
router.get("/login", (req, res) => res.render("login"));

router.post("/login",
    passport.authenticate("local", {
        successRedirect: "/blogs",
        failureRedirect: "/login"
    })
);

/* SIGNUP */
router.get("/signup", (req, res) => res.render("signup"));

router.post("/signup", async (req, res) => {
    const { email, password } = req.body;
    const exists = await User.findOne({ email });
    if (exists)
        return res.send("<script>alert('User exists');window.location='/signup'</script>");

    const hash = await bcrypt.hash(password, 10);
    await User.create({ email, password: hash });
    res.send("<script>alert('Signup successful');window.location='/login'</script>");
});

/* LOGOUT */
router.get("/logout", (req, res, next) => {
    req.logout(err => {
        if (err) return next(err);
        res.redirect("/login");
    });
});

/* BLOG LIST */
router.get("/blogs", ensureAuth, async (req, res) => {
    const blogs = await Blog.find();
    res.render("index", { blogs });
});

/* CREATE */
router.get("/create", ensureAuth, (req, res) => res.render("create"));

router.post("/create", ensureAuth, upload.single("image"), async (req, res) => {
    await Blog.create({
        title: req.body.title,
        content: req.body.content,
        image: req.file.filename,
        author: req.user.email
    });
    res.redirect("/blogs");
});

/* SHOW */
router.get("/blogs/:id", ensureAuth, async (req, res) => {
    const blog = await Blog.findById(req.params.id);
    res.render("show", { blog });
});

/* EDIT */
router.get("/edit/:id", ensureAuth, async (req, res) => {
    const blog = await Blog.findById(req.params.id);
    res.render("edit", { blog });
});

router.post("/edit/:id", ensureAuth, upload.single("image"), async (req, res) => {
    const blog = await Blog.findById(req.params.id);

    if (req.file) {
        fs.unlinkSync("uploads/" + blog.image);
        blog.image = req.file.filename;
    }

    blog.title = req.body.title;
    blog.content = req.body.content;
    await blog.save();

    res.redirect("/blogs");
});

/* DELETE */
router.get("/delete/:id", ensureAuth, async (req, res) => {
    const blog = await Blog.findById(req.params.id);
    fs.unlinkSync("uploads/" + blog.image);
    await blog.deleteOne();
    res.redirect("/blogs");
});

module.exports = router;
