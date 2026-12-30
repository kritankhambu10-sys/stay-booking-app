
const mongoose = require("mongoose");


const bookingShema = mongoose.Schema({
HomeId:{
  type: mongoose.Schema.Types.ObjectId,
  ref:"home",
  require: true
},
UserId:{
  type: mongoose.Schema.Types.ObjectId,
  require: true,
},
CheckInDate:{
  type:String,
  require:true,
},
CheckOutDate:{
  type:String,
  require:true,
},
Guest:{
  type:String,
  require:true,
},
Days:{
  type:String,
  require:true,
},

Total:{
  type:String,
  require:true,
}
,
UUID:{
  type:String,
},

Status:{
   type: String,
  enum:["Pending","Confirmed","Completed"],
  default:"Pending"
}


},{ timestamps: true })



module.exports = mongoose.model('booking',bookingShema)
  