const mongoose = require("mongoose");
const bcrypt = require('bcrypt');



const authShema = mongoose.Schema({
  FirstName:{
    type: String,
    require: [true,'First name is required']
  },
  LastName:{
    type: String,
    require: [true,'Last name is required']
  },

Email:{
  type:String,
  unique:true,
  require:[true,'Email is required']
 
},
Password:{
  type:String,
  require:[true,'Password is required']

},

Type:{
  type:String,
 enum:['host','user'],
 default: 'user',
},

favourates: [{
  type: mongoose.Schema.Types.ObjectId,
  ref: 'home'
}]
,
lastActiveAt:{
  type: String,
  
}

})

authShema
module.exports = mongoose.model('User',authShema)