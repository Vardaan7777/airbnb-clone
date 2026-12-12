const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const {listingSchema, reviewSchema } = require("../schema.js");
const Listing = require("../models/listing.js");

//checking if listing is valid or not
const validateListing = (req, res , next) => {
    let {error} = listingSchema.validate(req.body);
    if(error) {
        let errorMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(404, result.error);
    } else {
        next();
    }
};

//index route : page for all the listings
router.get("/",wrapAsync( async (req,res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", {allListings});
}));

//new route : function to add a new listing
router.get("/new", (req,res) => {
    res.render("listings/new.ejs");
});

//show route : represents details of a listing
router.get("/:id", wrapAsync(async (req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id).populate("reviews");

    //if the listing doesn't exist
    if(!listing) {
        req.flash("error", "Listing you requested for does not exist");
        res.redirect("/listings");
    }
    res.render("listings/show.ejs", {listing});
}));

//create route 
router.post("/",validateListing, wrapAsync (async (req,res, next) => {
    const newlisting = new Listing(req.body.listing);
    await newlisting.save();
    req.flash("success", "New Listing created!");
    res.redirect("/listings");
}));

//edit route
router.get("/:id/edit",wrapAsync( async (req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id);
    res.render("listings/edit.ejs", {listing});
}));

//update route : used to update details of a listing 
router.put("/:id",validateListing, wrapAsync( async (req,res) => {
    let {id} = req.params; //importing id/listing
    await Listing.findByIdAndUpdate(id, {...req.body.listing});
    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`); //redirecting back 
}));

//delete route
router.delete("/:id",wrapAsync(async (req, res) => {
    let {id} = req.params; //importing id/listing
    let deleteListing = await Listing.findByIdAndDelete(id);
    console.log(deleteListing); 
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings"); //redirecting back 
}));

module.exports = router;