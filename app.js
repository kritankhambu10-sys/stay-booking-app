const express = require('express');
const path = require('path');
const rootPath = require('./utils/pathUtils')
const http = require('http'); // ADD THIS
const { Server } = require('socket.io'); // Keep this
const cors = require("cors");

const session = require('express-session');
const MongoDBStore = require('connect-mongodb-session')(session);
const multer = require('multer')
const DB_PATH = "mongodb+srv://root:9869@coding.htfqavx.mongodb.net/airbnb?appName=Coding";


//local module
const storeRouter = require('./routes/storeRouter')

const hostRouter = require('./routes/hostRouter')

const authRouter = require('./routes/authRouter')

const {pageNotFound} = require('./controller/errors')

const { default: mongoose } = require('mongoose');
const { get } = require('http');

const app = express();
app.set('view engine', 'ejs');
app.set('views', 'views')


multer()

const storeData = new MongoDBStore({
  uri: DB_PATH,
  collection: "sessions"
})


app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(rootPath, 'public')));
app.use('/uploads', express.static(path.join(rootPath, 'uploads')));
app.use('/host/uploads', express.static(path.join(rootPath, 'uploads')));
app.use('/home/uploads', express.static(path.join(rootPath, 'uploads')));



app.use(session({
  secret: "knowledgeGate AI with Coding",
  resave: false,
  saveUninitialized: false,
  store: storeData
}));

const server = http.createServer(app); // 1. Create the HTTP server
const io = new Server(server);         // 2. Attach socket to the HTTP server

app.set('socketio', io); // 3. Share it with your controllers

app.use(authRouter);
app.use(storeRouter);


app.use("/host",(req,res,next)=>{
  if(!req.session.isLoggedIn){
    return res.redirect('/login')
  }
  else{
  next()
  }
})
app.use("/host",hostRouter); //concatination the host in main url




app.use(pageNotFound);

const PORT = 3009;
let _db;

mongoose.connect(DB_PATH).then((data)=>{
_db = data;
console.log("conected to mongoose")
server.listen(PORT, ()=>{console.log(`Server runnnig on http://localhost:${PORT}`)})

}).catch(err =>{
  console.log("error while connecting Mongoose",err)
})

const getDB=()=>{
if(!_db){
  console.log("db not got")
}
return _db
}

exports.getDB = getDB;
