exports.pageNotFound = (req,res,next)=>{
   // this page is call if we write wrong path that doesnt exist.
  res.status(404).render('404', { pageTitle: "Page not found", isLoggedIn: req.session.isLoggedIn });


}
