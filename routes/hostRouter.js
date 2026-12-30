const express = require('express')
const hostRouter = express.Router();
const multer = require('multer')
const homesController = require('../controller/host-controller');


const randomString = (length) => {
  const characters = 'abcdefghijklmnopqrstuvwxyz';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
};

const diskStorage = multer.diskStorage({
destination: (req,file,cb)=>{
cb(null,"uploads");
  },

filename: (req,file,cb)=>{
  
cb(null,randomString(10)+ '-' + file.originalname)
  }
})

const fileFilter = (req,file,cd)=>{
  if(['image/png',"image/jpeg","image/jpg"].includes(file.mimetype)){// yo vaneko file.mimetypejpg,png,jpeg yinimadha ma kuani yeuta vane true return gara 
     cd(null,true)
  }else{
     cd(null,false)
  }
}

const uploadMultiple = multer({ storage: diskStorage, fileFilter: fileFilter }).array(
  "Photo",
  10
);



hostRouter.get("/host-home",homesController.hostHome);

hostRouter.get("/add-home",homesController.getAddHome);


hostRouter.post("/add-home",uploadMultiple,homesController.postAddHome);

hostRouter.get("/edit-home/:editId",homesController.getEditHome);

hostRouter.post("/edit-home",uploadMultiple,homesController.postEditHome);

hostRouter.get("/home-delete/:deleteId", homesController.getDeleteHome);

hostRouter.get("/Revenue-Overview", homesController.revenue);


hostRouter.get("/userBookings", homesController.getUserBookings);


hostRouter.delete("/removeBookig", homesController.removeBookig);

hostRouter.put("/markBooked", homesController.markBooked);

module.exports = hostRouter;



