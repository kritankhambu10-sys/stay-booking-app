const mongoose = require("mongoose");


const homeShema = mongoose.Schema({

UserId:{
  type: mongoose.Schema.Types.ObjectId,
  require: true
},
  Category:[{
   type:String 
  }],
  Amenities:[{
      type:String 
  }],
  Photos:[{
 type:String 
  }],

  HouseName: {
    type: String,
    require: true,
  },
  Price: {
    type: Number,
    require: true,
  },
  LocationName: {
    type: String,
    require: true,
  },
  Rating: {
    type: Number,
    require: true,
  },

  Description:String
  ,
  hostMessage:String,
  selfCheckIn: { type: Boolean, default: false },
  allowRefund: { type: Boolean, default: false }
});


// this is pre hook / moddle ware
// homeShema.pre('findOneAndDelete', async function(next) {
//   const homeId = this.getQuery()._id;
//   console.log("Cascade delete triggered for homeId:", homeId);
//   await Favourate.deleteMany({ homeId });
//   next();
// });


module.exports = mongoose.model('home',homeShema)
  


/**
 * 
 *     this.HouseName = HouseName;
    this.Price = Price;
    this.LocationName = LocationName;
    this.Rating = Rating;
    this.Photo = Photo;
    this.Description = Description;
    if (_id) {
      this._id = _id;
    }
 * 
 * 
 *  save() {
 * 
 *   static fetchAll() {
 *   static getID(id) {
 * 
 * 
 *   static getID(id) {

      static getEditId() {}
 * 
 */

// this.id = id; // remove or define id separately if needed
