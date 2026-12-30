const mongoose = require("mongoose");
const ConversationSchema = new mongoose.Schema({


  participants: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }],

  lastMessage: {
    text: String,
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: {
    type: String,
    enum: ["Sent", "Delivered", "Seen"],
    default: "sent"
  }
  }

  

}, { timestamps: true });

const Conversation = mongoose.model("Conversation", ConversationSchema);


module.exports = Conversation;

