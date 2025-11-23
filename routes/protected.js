const express = require("express");
const router = express.Router();


const { verifyAccess, requireRole } = require("../middleware/auth");

const User = require("../models/User");
const { body, validationResult } = require("express-validator");
const validator = require("validator");
const { encrypt, decrypt } = require("../utils/crypto");



router.get("/auth/me", verifyAccess, async (req, res) => {
  const user = await User.findById(req.user.sub).select("-passwordHash");
  res.json(user);
});

router.get("/profile", verifyAccess, async (req, res) => {
  const user = await User.findById(req.user.sub).select("-passwordHash");
  const bioPlain = decrypt(user.bioEncrypted);

  res.json({
    ...user.toObject(),
    bio: bioPlain || ""
  });
});



router.get("/dashboard", verifyAccess, async (req, res) => {
  const user = await User.findById(req.user.sub).select("-passwordHash");
  const bioPlain = decrypt(user.bioEncrypted);

  res.render("dashboard", {
    user: {
      ...user.toObject(),
      bio: bioPlain || ""
    },
    errors: []
  });
});



router.post(
  "/profile/update",
  verifyAccess,
  [
    body("name")
      .trim()
      .isLength({ min: 3, max: 50 })
      .matches(/^[A-Za-z\s]+$/)
      .withMessage("Name must be 3–50 alphabetic characters.")
      .escape(),

    body("email")
      .trim()
      .isEmail()
      .withMessage("Email must be valid.")
      .normalizeEmail(),

    body("bio")
      .trim()
      .isLength({ max: 500 })
      .withMessage("Bio must be max 500 characters.")
      .custom((value) => {
        if (/<[^>]*>/.test(value)) throw new Error("Bio cannot contain HTML tags.");
        if (!/^[A-Za-z0-9\s.,'"\-!?()]*$/.test(value))
          throw new Error("Bio cannot contain special characters.");
        return true;
      })
      .escape()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    const user = await User.findById(req.user.sub).select("-passwordHash");

    if (!errors.isEmpty()) {
      return res.status(400).render("dashboard", {
        user: {
          ...user.toObject(),
          bio: decrypt(user.bioEncrypted) || ""
        },
        errors: errors.array()
      });
    }

    const { name, email, bio } = req.body;

    const safeName = validator.escape(name);
    const safeEmail = validator.normalizeEmail(email);
    const safeBio = validator.escape(bio);

    user.name = safeName;
    user.email = safeEmail; // plaintext for login lookup
    user.emailEncrypted = encrypt(safeEmail);
    user.bioEncrypted = encrypt(safeBio);

    await user.save();
    res.redirect("/dashboard");
  }
);


router.get("/admin", verifyAccess, requireRole("Admin"), async (req, res) => {
  const user = await User.findById(req.user.sub).select("-passwordHash");
  res.json({
    email: user.email,
    name: user.name,
    message: `Welcome ${user.name}, you are successfully logged in as an Admin.`,
    view: "admin-view"
  });
});

module.exports = router;
