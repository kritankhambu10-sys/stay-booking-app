const Home = require("../models/home");
const { ObjectId } = require("mongodb");
const user = require('../models/auth')
const mongoose = require('mongoose');
const path = require('path');
const rootPath = require('../utils/pathUtils')
const Conversation = require('../models/conversation')
const Messages = require('../models/Message')
const crypto = require("crypto");
const { formatDistanceToNow } = require('date-fns');
const cors = require("cors");
const Booking = require("../models/Bookings")
const Review = require("../models/reviews")

exports.getHome = (req, res, next) => {
    const category = req.query.category;

    Home.find().then((registeredHouse) => {
        
        if (req.headers.accept.indexOf('json') > -1) {
           const home = registeredHouse.filter(home => home.Category.includes(category))
           if(category === "All Homes"){
             return res.json({home:registeredHouse}); 
           }else{
            return res.json({home}); 
           }
        }
        res.render("store/index", {
            registeredHouse,
            pageTitle: "index",
            status: "index",
            isLoggedIn: req.session.isLoggedIn,
            Type: req.session.user
        });
    }).catch(err => console.log(err));
};

exports.getIndex = (req, res, next) => {
    const category =  req.query.category;
   
    const query = category ? { Category: category } : {};

    Home.find().then((registeredHouse) => {
      
        if (req.headers.accept.indexOf('json') > -1) {
           const home = registeredHouse.filter(home => home.Category.includes(query.Category))
             return res.json({home}); 
        }
        res.render("store/index", {
            registeredHouse,
            pageTitle: "index",
            status: "index",
            isLoggedIn: req.session.isLoggedIn,
            Type: req.session.user
        });
    }).catch(err => console.log(err));
};
exports.userGetHome = (req, res, next) => {

  Home.find().then((registeredHouse) => {
    res.render("store/home-list", {
      home: registeredHouse,
      homeTitle: "Home List",
      status: "home",
      isLoggedIn: req.session.isLoggedIn,
      Type: req.session.user
    });
  });
  //__dirname means curent file location like hostRouter and ../ mean kati wota file back garepaxi views folder auxa.
};

exports.userBooking = (req, res, next) => {
  res.render("store/bookings", {
    pageTitle: "My Bookings",
    status: "bookings",
    isLoggedIn: req.session.isLoggedIn,
    Type: req.session.user
  });

};


exports.favorateList = (req, res, next) => {
const userId = req.session.user._id;

user.findById(userId).populate('favourates').then((favourateList)=>{
        res.render("store/favourate-list", {
        favourates: favourateList.favourates,
        pageTitle: "My Favourates",
        status: "favourate",
        isLoggedIn: req.session.isLoggedIn,
        Type: req.session.user
      });
})

};



  // //fetching relation
  // Favourate.find().
  // populate('homeId').
  // then((favourates) => {
  //   console.log(favourates);
  //   const favourateList = favourates.map((fav) => fav.homeId)
  //   console.log("yei ho",favourateList)

  //     res.render("store/favourate-list", {
  //       favourates: favourateList,
  //       pageTitle: "My Favourates",
  //       status: "favourate",
  //       isLoggedIn: req.session.isLoggedIn,
  //       Type: req.session.user
  //     });
  //   });



exports.getHomeDetails = (req, res, next) => {
  const homeID = req.params.homeId;

  Home.findOne({ _id: homeID }).then(async(registeredHouse) => {
    if (!registeredHouse) {
      console.log("home not found");
      return res.redirect("/home");
    }
     const userInfo = await user.findById(registeredHouse.UserId)
    res.render("store/home-detail", {
      home: registeredHouse,
      hostName: `${userInfo?.FirstName} ${userInfo?.LastName?userInfo.LastName:""}`,
      hostId:registeredHouse.UserId,
      pageTitle: "Home Details",
      status: "home",
      isLoggedIn: req.session.isLoggedIn,
      Type: req.session.user
    });
  });
};

exports.postAddToFavorate = async (req, res, next) => {
  const homeId = req.body._id;
  const userId = req.session.user._id;
  const userData = await user.findById(userId)
  if (!userData.favourates.includes(homeId)){
  userData.favourates.push(homeId)
  await userData.save();


  
  }

  res.redirect("/favourates")









// const fav = new Favourate({homeId});

//   Favourate.findOne({ homeId }).then((idExist) => {
//     if (idExist) {
//       console.log("id already exist");
//       return res.redirect("/favourates");
//     }
//     return fav.save().then(() => {
//       console.log("fav added");
//       res.redirect("/favourates");
//     });
//   });
};

exports.removefavorateList = async (req, res, next) => {

  const homeId = req.params.homeId;
  const userId = req.session.user._id;
  const userData = await user.findById(userId)
 if(userData.favourates.includes(homeId)){

// Remove the homeId from user's favourites array
userData.favourates = userData.favourates.filter(
  (fav) => fav.toString() !== homeId // convert ObjectId to string for comparison
 
);
 await userData.save()
 res.redirect("/favourates")
 }


  // console.log("deleteeeeeee", req.params.homeId);
  // Favourate.findOneAndDelete({ homeId: req.params.homeId })
  //   .then((result) => {
  //     console.log("favourate home deleted");
  //   })
  //   .catch((error) => {
  //     console.log("error while deleteing favourates");
  //   })
  //   .finally(() => {
  //     return res.redirect("/favourates");
  //   });
};


exports.downloadPdf = (req,res)=>{
  const homeId = req.params.homeId
if(!req.session.isLoggedIn){
  return  res.redirect('/login')
}
else{
  const fileName = `home`+`.pdf`
  const filePath = path.join(rootPath, "public", "rules", fileName);
 res.download(filePath,fileName)
}

}




exports.userMessage = async(req,res)=>{
const objectId = new mongoose.Types.ObjectId(req.body.hostId);
  const  UserActiveAt = await user.findById(objectId)
  .select("lastActiveAt");

const time1 = new Date();
const time2 = new Date(UserActiveAt.lastActiveAt);
const diffInSecond = (time1 - time2) / (1000);
const io = req.app.get('socketio');
const participants = [req.session.user. _id,objectId]
const sender = req.session.user. _id;
const text = req.body.message;
const convExist = await Conversation.findOne({participants: {$all:participants}})
const conversationId = convExist?._id || null;
convExist.lastMessage = {text,sender,status:diffInSecond>3?"Sent":"Delivered"}
const time = await convExist.save();

if(!conversationId){
const addConversation = await new Conversation({participants,lastMessage:{text,sender}});
const response = await addConversation.save();
const addMessage = await new Messages({conversationId:response._id,sender,text});
await addMessage.save()
io.emit("newMessage", {
      senderId: req.session.user. _id,
      receiverId: objectId,
      status: diffInSecond > 2 ?"Sent":"Delivered"
    });
res.redirect("/messages")

}
else{

  const addMessage = await new Messages({conversationId,sender,text});
  await addMessage.save()

  io.emit("newMessage", {
      senderId: req.session.user. _id,
      receiverId: objectId,
      status: diffInSecond<1?"Sent":"Delivered"
    });
  res.json("msg added")
  
}
}

exports.messages = async(req,res)=>{
    res.render("store/messages",{
     pageTitle: "chats",
      status: "messages",
      isLoggedIn: req.session.isLoggedIn,
      Type: req.session.user,

    });
}



exports.getSideBar= async(req,res)=>{

const convExist = await Conversation.find({participants: {$in:req.session.user._id}}).sort({ createdAt: -1 }).populate("participants")
const hostId = req.session.user._id;
const Inbox = convExist.map(object => {
  const host = object.participants.find(user => !user._id.equals(req.session.user._id));



const time1 = new Date();
const time2 = new Date(host.lastActiveAt);
const diffInMs = time1 - time2; 
const diffInMinutes = diffInMs / (1000 * 60);
const diffInHours = diffInMs / (1000 * 60 * 60);
const activeStatus = diffInMinutes>5  ? diffInMinutes<60?`${Math.floor(diffInMinutes)}min`:`${Math.floor(diffInHours)}hrs` : false;
const showStatus =  diffInHours<=24 ? true : false
  return {
    time: formatDistanceToNow(new Date(object.updatedAt)).replace(/about/g,"").trim(),
    read : !object.lastMessage.sender.equals(req.session.user._id) && object.lastMessage.status !== "Seen"?true:false,
    lastmsg: object.lastMessage.text,
    sender: object.lastMessage.sender,
    UserInfo: host ? { FirstName: host.FirstName, LastName: host.LastName,_id:host._id,activeStatus,showStatus} : null
  };
});

res.json({Inbox})
}


exports.getMessage = async(req,res)=>{
  const page = req.query.page;

const hostId = new mongoose.Types.ObjectId(req.query.id);
const participants = [req.session.user. _id,hostId]
const chats = await Conversation.findOne({participants: {$all:participants}})
const mssg = await Messages.find({conversationId:chats._id}).sort({ createdAt: -1 })
const finalMessages = mssg.reverse();
const getFrom = mssg.length-page;
 const getTo = getFrom + 5;



if(!chats.lastMessage.sender.equals(req.session.user. _id) && chats.lastMessage.status === "Delivered"){
chats.lastMessage.status ="Seen";
await chats.save()

}


const MessageStatus = chats.lastMessage.sender.equals(req.session.user. _id) ? chats.lastMessage.status : false;

const formatTime = (isoDate) => {

  const date = new Date(isoDate);
  const now = new Date();
  const diffTime = now.setHours(0,0,0,0) - new Date(isoDate).setHours(0,0,0,0);
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  const timeStr = new Date(isoDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  if (diffDays === 0) return `Today ${timeStr}`;
  if (diffDays === 1) return `Yesterday ${timeStr}`;
  if (diffDays < 7) return `${new Date(isoDate).toLocaleDateString([], { weekday: 'long' })} ${timeStr}`;
  return new Date(isoDate).toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' });
};

function getchats(msge){
const finalMessages = msge.reverse();
let date = mssg[getTo + 1]?.createdAt || new Date()
const dateANdMsg = []
finalMessages.forEach((item,index)=>{
  if(date !== item.createdAt){
  const time1 = new Date(date);
const time2 = new Date(item.createdAt);

const diffInMs = time1 - time2; 
const diffInMinutes = diffInMs / (1000 * 60);
const diffInHours = diffInMs / (1000 * 60 * 60);
  date = item.createdAt

const itemObj = item.toObject(); 
const time = formatTime(item.createdAt);
itemObj.displayTime = `${time.split(" ")[1]} ${time.split(" ")[2]}`

if(diffInHours>2){
dateANdMsg.push(itemObj)
dateANdMsg.push(time)

return;
  }

dateANdMsg.push(itemObj)
 if(getFrom <= 5 && getFrom > 0 && index == finalMessages.length){
   dateANdMsg.push(formatTime(msge[msge.length]?.createdAt))

 }
  }
})

res.json({ mssg: dateANdMsg.reverse(),MessageStatus});
}


 if(getFrom <= 5 && getFrom > 0){
const msge = mssg.slice(0,getFrom)
getchats(msge)
return;
 }

 if(getFrom > 5){
const msge = mssg.slice(getFrom,getTo)
getchats(msge)
return;
 }


res.json({ mssg: [] ,MessageStatus});

}


exports.activeStatus = async(req,res)=>{
  if(req.session && req.session.user){
const convExist = await Conversation.find({participants: {$in:[req.session.user._id]}})

const unread = convExist.filter(item=> !item.lastMessage.sender.equals(req.session.user._id) && item.lastMessage.status !== "Seen");

for(let convo of convExist){
   if (
      convo.lastMessage.sender.toString() !== req.session.user._id.toString() && convo.lastMessage.status === "Sent"
    ) {
convo.lastMessage.status ="Delivered";
await convo.save()
}
}
const UserInfo = await user.findById(req.session?.user._id)
UserInfo.lastActiveAt = new Date();
const active = await UserInfo.save()
res.json({unread:unread.length})

  }
}


exports.loadActivityStatus = async (req, res) => {
  try {
    const hostId = new mongoose.Types.ObjectId(req.query.id);
    const userId = req.session.user._id;

    const chat = await Conversation.findOne({ 
      participants: { $all: [userId, hostId] } 
    });

    if (!chat || !chat.lastMessage) {
      return res.json(false);
    }

  
    if (chat.lastMessage.sender.equals(userId)) {
      return res.json(chat.lastMessage.status); 
    } else {

      return res.json(false);
    }

  } catch (error) {
    res.status(500).json(false);
  }
};




exports.initOrder = async(req,res)=>{
const bookItem = await Booking.findById(req.body.BookId); const secretKey ="8gBm/:&EnhH.1/q";
  try{
  const product_code = "EPAYTEST";

  const transaction_uuid = Math.random().toString(36).substring(2) + Date.now().toString(36);
  bookItem.UUID = transaction_uuid;
  await bookItem.save();

let amount = Number(req.body.total);;
let tax_amount = 0;
let product_service_charge = 0
let product_delivery_charge = 0


let total_amount = amount + tax_amount + product_service_charge + product_delivery_charge;
 const message = `total_amount=${total_amount},transaction_uuid=${transaction_uuid},product_code=${product_code}`;

const hmac = crypto.createHmac("sha256", secretKey);
hmac.update(message);
const signature = hmac.digest("base64");

res.json({product_code,transaction_uuid,signature,amount,tax_amount,product_service_charge,product_delivery_charge,total_amount})
  }
  catch(err){
    console.log("error while making signature",err)
  }

}


exports.BookHome =async(req,res)=>{
    const {checkInDate,checkOutDate,guest,days,total} = req.body;
    const homeId = new mongoose.Types.ObjectId(req.body.homeId);
    const userId = req.session.user._id;
if (!req.session.user || !userId) {
    return res.status(401).json({ message: "User not found" });
}

  const addBooking = new Booking({HomeId:homeId,UserId:userId,CheckInDate:checkInDate,CheckOutDate:checkOutDate,Guest:guest,Days:days,Total:total})
   const response = await addBooking.save();
   console.log(response)
}


exports.getBooking = async(req,res)=>{
const UserId = req.session?.user._id;
const bookings = await Booking.find({UserId}).sort({ createdAt: -1 }).populate("HomeId")

res.json({bookings})
}

exports.paymentSuccessPage = async(req,res)=>{
res.render("store/payment-successPage")
}

exports.paymentFailPage = async(req,res)=>{
res.render("store/payment-fail")
}


exports.paymentDone = async(req,res)=>{
const bookedItem = await Booking.findOne({UUID:req.body.UUID})

if(bookedItem && bookedItem.Status === "Pending"){
  bookedItem.Status = "Confirmed"
  const response = await bookedItem.save();
 res.json({msg:"payment successful"})
}
}




exports.homeReview = async(req,res)=>{
const {rating,comment,homeId} = req.body;
console.log(rating)
const review =  new Review({Rating:Number(rating),UserId:req.session.user._id,Comment:comment,HomeId:homeId})
const addReview = await review.save()
res.json({msg:"Review added succesfully"})
}

exports.getReview = async (req, res) => {
  const LIMIT = 5;

  const page = Number(req.query.page);

const pipeline = [
   { $match: { HomeId: new mongoose.Types.ObjectId(req.query.homeId)} },
  {
    $lookup: {
      from: "users",
      localField: "UserId",
      foreignField:"_id",
      as: "User"
    }
},{ $unwind: "$User" },
  
  { $skip: page },

  { $limit: LIMIT },
   {
    $project: {
      UserName: {$concat: ['$User.FirstName'," ","$User.LastName"]},
      Comment: 1,
      Guest:1,
      Rating: 1,
      createdAt:1
      

    }
  }

]
  
  const reviews = await Review.aggregate(pipeline);

  console.log(reviews)
  res.json({ splitData:reviews, userName: req.session.user.FirstName +" "+req.session.user.FirstName});
};
