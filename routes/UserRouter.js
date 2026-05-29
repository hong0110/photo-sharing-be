const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const requireLogin = require("../middleware/auth");

const router = express.Router();

/**
 * POST /user
 * Register new user
 */
router.post("/", async (req, res) => {
  try {
    const {
      login_name,
      password,
      first_name,
      last_name,
      location,
      description,
      occupation,
    } = req.body;

    if (
      !login_name ||
      !password ||
      !first_name ||
      !last_name
    ) {
      return res.status(400).json({
        error:
          "login_name, password, first_name and last_name are required",
      });
    }

    const existingUser = await User.findOne({
      login_name,
    });

    if (existingUser) {
      return res.status(400).json({
        error: "Login name already exists",
      });
    }

    const newUser = await User.create({
      login_name,
      password,
      first_name,
      last_name,
      location,
      description,
      occupation,
    });

    req.session.user = {
      _id: newUser._id,
      first_name: newUser.first_name,
      login_name: newUser.login_name,
    };

    res.status(200).json({
      _id: newUser._id,
      first_name: newUser.first_name,
      last_name: newUser.last_name,
      login_name: newUser.login_name,
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

/**
 * GET /user/current
 */
router.get("/current", requireLogin, async (req, res) => {
  try {
    const user = await User.findById(
      req.session.user._id
    ).select(
      "_id first_name last_name login_name"
    );

    if (!user) {
      return res.status(400).json({
        error: "User not found",
      });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

/**
 * GET /user/list
 */
router.get("/list", requireLogin, async (req, res) => {
  try {
    const users = await User.find(
      {},
      "_id first_name last_name"
    );

    res.json(users);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

/**
 * GET /user/:id
 */
router.get("/:id", requireLogin, async (req, res) => {
  try {
    const userId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        error: "Invalid user id",
      });
    }

    const user = await User.findById(userId).select(
      "_id first_name last_name location description occupation login_name"
    );

    if (!user) {
      return res.status(400).json({
        error: "User not found",
      });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

/**
 * POST /user/admin/login
 */
router.post("/admin/login", async (req, res) => {
  try {
    const { login_name, password } = req.body;

    if (!login_name || !password) {
      return res.status(400).json({
        error:
          "login_name and password are required",
      });
    }

    const user = await User.findOne({
      login_name,
    });

    if (!user) {
      return res.status(400).json({
        error:
          "Invalid login name or password",
      });
    }

    if (user.password !== password) {
      return res.status(400).json({
        error:
          "Invalid login name or password",
      });
    }

    req.session.user = {
      _id: user._id,
      first_name: user.first_name,
      login_name: user.login_name,
    };

    res.json({
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name,
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

/**
 * POST /user/admin/logout
 */
router.post("/admin/logout", (req, res) => {
  if (!req.session.user) {
    return res.status(400).json({
      error: "No user logged in",
    });
  }

  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({
        error: err.message,
      });
    }

    res.json({
      message: "Logout successful",
    });
  });
});

module.exports = router;