const mongoose = require("mongoose");
const MessageSchema = new mongoose.Schema({
 
  conversationId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Conversation',
    required: true 
  },

  sender: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true 
  },

  
  
  text: { type: String, required: true },
  
  status: { 
    type: String, 
    enum: ['sent', 'delivered', 'read'], 
    default: 'sent' 
  }
}, { timestamps: true }); 

const Messages = mongoose.model("Messages", MessageSchema);


module.exports = Messages;