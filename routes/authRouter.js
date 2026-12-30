
//external module


const express = require('express')

const authRouter = express.Router();


const authController = require('../controller/auth-controller');


authRouter.get("/login",authController.getUserLogin);
authRouter.post("/login",authController.postUserLogin);
authRouter.get("/signup",authController.getUserSignup);
authRouter.post("/signup",authController.postUserSignup);
authRouter.get("/logout",authController.userLogout);

module.exports = authRouter;

