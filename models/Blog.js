const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema({
    title: String,
    content: String,
    image: String,
    author: String
});

module.exports = mongoose.model("Blog", blogSchema);
