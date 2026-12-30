
const mongoose = require("mongoose");


const reviewShema = mongoose.Schema({
HomeId:{
  type: mongoose.Schema.Types.ObjectId,
  ref:"home",
  require: true
},

UserId:{
   type: mongoose.Schema.Types.ObjectId,
  ref:"user",
  require: true 
}
,
Comment:{
  type: String,
  require: true,
},
Rating:{
  type: Number,
}

},{ timestamps: true })



module.exports = mongoose.model('reviews',reviewShema)
  