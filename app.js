//importing all the packages used in the project 
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverrride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const flash = require("connect-flash");

//routes
const listings = require("./routes/listing.js");
const reviews = require("./routes/review.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

//checking current server status
main().then(() => {
    console.log("connected to DB.");
}).catch(err => {
    console.log(err);
});

//connecting server to the database
async function main() {
    await mongoose.connect(MONGO_URL);
}

app.set("view engine", "ejs"); //uses ejs for pages
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended: true}));
app.use(methodOverrride("_method"));
app.engine('ejs', ejsMate); //running ejs files
app.use(express.static(path.join(__dirname, "/public")));
//Serves CSS,images and browser JavaScript from the public folder.

//adding cookies concept
const sessionOptions = {
    secret: "mysupersecretcode", //access key [user -> admin]
    resave: false,
    saveUnitialized: true,
    cookie: { //stores session data temporarily
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000, //Expiry date : estimating a week of temporary storage of each session [measured in milliseconds]
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true, //used for security purposes later
    }
};

//message displayed on root page
app.get("/", (req,res) => {
    res.send("Hii, I am root.");
});

//flash message when changes in listings happen
app.use(session(sessionOptions));
app.use(flash());

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    next();
});

//connecting routes
app.use("/listings", listings);
app.use("/listings/:id/reviews", reviews);

app.all("/*splat", (req, res, next) => {
    next(new ExpressError(404, "Page not found"));
});

app.use((err, req, res, next) => {
    let {statusCode = 500, message = "Something went wrong! "} = err;
    res.status(statusCode).render("error.ejs", {message});
    //res.status(statusCode).send(message);
});

app.listen(8080, () => {
    console.log("server is listening to port 8080");
});