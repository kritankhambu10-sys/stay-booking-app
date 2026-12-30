const Home = require("../models/home");

const path = require('path');
const rootPath = require('../utils/pathUtils');
const fs = require('fs').promises;
const Booking = require("../models/Bookings")
const mongoose = require('mongoose');
exports.hostHome = (req, res, next) => {
 
try{

if(req.session.user.Type === "host"){
  Home.find({UserId:req.session.user._id}).then((registeredHouse) => {
    res.render("host/host-home-list", {
      hostHome: registeredHouse,
      pageTitle: "host home",
      status: "hostHome",
      isLoggedIn: req.session.isLoggedIn,
      Type: req.session.user
    });
  });
}else{
  return res.render("/")
}
}catch(err)
{
    console.log("err while fetching host home")
  }
};

exports.getAddHome = (req, res, next) => {
  console.log("Register your home here");
  res.render("host/add-home", { homeTitle: "Add home", status: "addHome",isLoggedIn: req.session.isLoggedIn, Type: req.session.user});
};

exports.postAddHome = (req, res, next) => {

console.log(req.body.hostMessage)
const Photos = req.files.map(photo=>photo.path)
  //Destructuring is just a shortcut to get values from objects or arrays.
const { HouseName, Price, LocationName, Rating, Description } = req.body;

if(req.session.user.Type === "host"){

const homes = new Home({
  UserId:req.session.user._id,
  Category:req.body.category,
  Amenities:req.body.amenities,
  Photos,
  HouseName,
  Price,
  LocationName,
  Rating,
  Description,
  hostMessage:req.body.hostMessage,
  selfCheckIn:req.body.selfCheckIn,
  allowRefund:req.body.allowRefund,

  
});
homes.save().then((data)=>{
    console.log(data)
      res.redirect("/host/host-home");
      console.log("home add succedfully and id is",req.session.user._id)
  }).catch(err=>{
    console.log("error while adding home",err)
  });

}else{
  console.log("User cant add home")
}
};


exports.getEditHome = (req, res, next) => {
  const editId = req.params.editId;
  const editing = req.query.flag === "true";
  Home.find().then((registeredHouse) => {
    
    const refill = registeredHouse.find((home) => home._id == editId);
console.log(refill)
    res.render("host/edit-home", {
      refill,
      editing, // pass the single home for editing if needed
      pageTitle: "host home",
      status: "hostHome",
      isLoggedIn: req.session.isLoggedIn,
      Type: req.session.user
    });
  });
};



exports.postEditHome = async(req, res, next) => {
try{

const home = await Home.findById(req.body._id)
for(let photo of home.Photos){
  const filePath = path.join(rootPath,photo);
  await fs.unlink(filePath)
}
const Photos = req.files.map(photo=>photo.path)
const { HouseName, Price, LocationName, Rating, Description } = req.body;
const edit =  await Home.findByIdAndUpdate(req.body._id,{
  Category:req.body.category,
  Amenities:req.body.amenities,
  Photos,
  HouseName,
  Price,
  LocationName,
  Rating,
  Description,
  selfCheckIn:req.body.selfCheckIn,
  allowRefund:req.body.allowRefund,
hostMessage:req.body.hostMessage
})
  res.redirect("/host/host-home");}
  catch(err){
    console.log("error while editing",err)
  }

};




exports.getDeleteHome = (req, res, next) => {
  console.log("Deleting homeId:", req.params.deleteId);

  Home.findByIdAndDelete(req.params.deleteId)
    .then(() => {
      res.redirect("/host/host-home");
    })
    .catch((error) => {
      console.log("Error in delete home:", error);
    });
};


exports.revenue = async(req,res)=>{
res.render("host/Revenue-Overview",{
      pageTitle: "host home",
      status: "hostHome",
      isLoggedIn: req.session.isLoggedIn,
      Type: req.session.user
    })
};


exports.getUserBookings= async(req,res)=>{

  if(req.session.user.Type !== "host"){
    return res.status(401).json({msg:"only host allowed"})
  }

const hostId = req.session.user._id
const status = req.query.status;

const pipeline = [
    {
      $lookup: {
        from: "homes", 
        localField: "HomeId",
        foreignField: "_id",
        as: "homeDetails"
      }
      
    }
    ,
    { $unwind: "$homeDetails" }, // Turn array into object
    {
      $match: {
        "homeDetails.UserId": new mongoose.Types.ObjectId(hostId)
      }
    },
    {
    $lookup: {
      from: "users",
      localField: "UserId",
      foreignField: "_id",
      as: "userDetails"
    }
  },
  { $unwind: "$userDetails" },
 {
    $project: {
      CheckInDate: 1,
      CheckOutDate: 1,
      Guest:1,
      Total: 1,
      Status: 1,
      "userDetails.FirstName": 1,
      "userDetails.LastName": 1, 
      "homeDetails.HouseName": 1  
    }
  }
  ];
  
  if(["Pending","Confirmed","Completed"].includes(status)){
pipeline.push({$match: { "Status": `${status}` }})
}

 const data = await Booking.aggregate(pipeline);
 const BookedData = data.filter(item=> item.Status === "Completed")
const sum = BookedData.reduce((acc,crr)=>acc +  Number(crr.Total),0)
console.log(sum)
res.json({Bookings:data,TotalEarning:sum,BookedNumber:BookedData.length})
}



exports.removeBookig= async(req,res)=>{
const take = await Booking.findOneAndDelete({_id:req.query.id})
res.json({msg:"sucessfully deleted"})

}

exports.markBooked= async(req,res)=>{
  const getBooking = await Booking.findById(req.query.id)
  if(getBooking.Status !== "Completed"){
    getBooking.Status = "Completed";
    await getBooking.save();
    res.json({msg:"sucessfully Edited"})
  }


}