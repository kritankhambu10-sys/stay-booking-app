const Users = require("../models/auth");
const { check, validationResult } = require("express-validator");
const bcrypt = require('bcryptjs');   // ✅ Add this line


exports.getUserLogin = (req, res) => {
  res.render("store/login", {
    status: "login",
    title: "Login Page",
    isLoggedIn: req.session.isLoggedIn,
    errorMessages: "",
    Email: "",
  });
};
exports.postUserLogin = async (req, res) => {
  const { Email, Password } = req.body;

  const user = await Users.findOne({ Email });
  if (!user) {
    return res.status(422).render("store/login", {
      status: "login",
      title: "Login Page",
      isLoggedIn: false,
      errorMessages: ["Invalid email or password"],  // make it array for EJS loop
      Email,
    });
  }

  const isMatched = await bcrypt.compare(Password, user.Password); // ✅ correct order
  if (!isMatched) {
    return res.status(422).render("store/login", {
      status: "login",
      title: "Login Page",
      isLoggedIn: false,
      errorMessages: ["Incorrect password"], // array
      Email,
    });
  }

  console.log(isMatched); // true
  req.session.isLoggedIn = true;
  req.session.user = user;
  await req.session.save();
  res.redirect("/");
};

exports.getUserSignup = (req, res) => {
  res.render("store/signup", {
    status: "signup",
    title: "Signup Page",
    isLoggedIn: req.session.isLoggedIn,
    errorMessages: [],       // no errors on first load
    oldInput: {              // empty values on first load
      FirstName: "",
      LastName: "",
      Email: "",
      Type: ""
    }
  });
};


exports.postUserSignup = [
  check("FirstName")
    .trim()
    .notEmpty()
    .withMessage("First name is required")
    .isLength({ min: 2 })
    .withMessage("First name must be at least 2 characters"),

  check("LastName")
    .trim()
    .notEmpty()
    .withMessage("Last name is required")
    .isLength({ min: 2 })
    .withMessage("Last name must be at least 2 characters"),

  check("Email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email address")
    .normalizeEmail(),

  check("Password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters")
    .matches(/[!@#$%^&*(),.?":{}|<>]/)
    .withMessage("Password must contain at least one special character"),

  check("ConfirmPassword")
    .custom((value, { req }) => value === req.body.Password)
    .withMessage("Passwords do not match"),

  check("Type").notEmpty().withMessage("User type is required"),

  // Actual handler function
  (req, res) => {
    const { FirstName, LastName, Email, Password, ConfirmPassword, Type } =
      req.body;
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      console.log(errors.array());
      return res.status(422).render("store/signup", {
        status: "signup",
        title: "Signup Page",
        isLoggedIn: false,
        errorMessages: errors.array().map((err) => err.msg),
        oldInput: { FirstName, LastName, Email, Type },
      });
    } else {
      bcrypt
        .hash(Password, 12)
        .then((hashedPassword) => {
          const newUser = new Users({
            FirstName,
            LastName,
            Email,
            Password:hashedPassword,
            Type,
          });
          return newUser.save();
        })
        .then(() => {
          res.redirect("/login");
        })
        .catch((err) => {
          return res.status(422).render("store/signup", {
            status: "signup",
            title: "Signup Page",
            isLoggedIn: false,
            errorMessages: [err.message],
            oldInput: { FirstName, LastName, Email, Type },
          });
        });
    }
  },
];

exports.userLogout = (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
};
