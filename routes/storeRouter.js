
//external module


const express = require('express')

const storeRouter = express.Router();


const homesController = require('../controller/store-controller');

storeRouter.get("/", homesController.getHome);



storeRouter.get("/home",homesController.userGetHome);

storeRouter.get("/bookings",homesController.userBooking);


storeRouter.get("/home/:homeId",homesController.getHomeDetails)

storeRouter.post("/favourates",homesController.postAddToFavorate);
storeRouter.get("/favourates",homesController.favorateList);

storeRouter.post("/favourates/delete/:homeId",homesController.removefavorateList);

storeRouter.get("/rule/:homeId",homesController.downloadPdf);
storeRouter.get("/messages",homesController.messages);
storeRouter.post("/userMessage",homesController.userMessage);
storeRouter.get("/getChat",homesController.getMessage);
storeRouter.get("/activeStatus",homesController.activeStatus);

storeRouter.get("/getSideBar",homesController.getSideBar);

storeRouter.get("/loadActivityStatus",homesController.loadActivityStatus);
storeRouter.post("/initOrder",homesController.initOrder);
storeRouter.post("/BookHome",homesController.BookHome);

storeRouter.get("/getBooking",homesController.getBooking);
storeRouter.get("/payment-successPage",homesController.paymentSuccessPage);
storeRouter.get("/payment-failPage",homesController.paymentFailPage);
storeRouter.post("/paymentDone",homesController.paymentDone);

storeRouter.post("/homeReview",homesController.homeReview);
storeRouter.get("/getReview",homesController.getReview);
module.exports = storeRouter;

