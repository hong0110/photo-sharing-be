const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");

const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const requireLogin = require("../middleware/auth");

const router = express.Router();

/* ---------- MULTER ---------- */

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, path.join(__dirname, "../images"));
  },

  filename(req, file, cb) {
    const uniqueName =
      Date.now() + "-" + file.originalname;

    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
});

/* ---------- GET PHOTOS ---------- */

router.get("/photosOfUser/:id", requireLogin, async (req, res) => {
  try {
    const userId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        error: "Invalid user id",
      });
    }

    const photos = await Photo.find({
      user_id: userId,
    });

    const result = [];

    for (const photo of photos) {
      const photoObj = {
        _id: photo._id,
        file_name: photo.file_name,
        date_time: photo.date_time,
        comments: [],
      };

      for (const comment of photo.comments) {
        const user = await User.findById(
          comment.user_id
        ).select("_id first_name last_name");

        photoObj.comments.push({
          _id: comment._id,
          comment: comment.comment,
          date_time: comment.date_time,
          user,
        });
      }

      result.push(photoObj);
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

/* ---------- COMMENT ---------- */

router.post(
  "/commentsOfPhoto/:photo_id",
  requireLogin,
  async (req, res) => {
    try {
      const { photo_id } = req.params;
      const { comment } = req.body;

      if (!comment || comment.trim() === "") {
        return res.status(400).json({
          error: "Comment cannot be empty",
        });
      }

      const photo = await Photo.findById(photo_id);

      if (!photo) {
        return res.status(400).json({
          error: "Photo not found",
        });
      }

      photo.comments.push({
        comment,
        user_id: req.session.user._id,
        date_time: new Date(),
      });

      await photo.save();

      res.json({
        message: "Comment added successfully",
      });
    } catch (err) {
      res.status(500).json({
        error: err.message,
      });
    }
  }
);

/* ---------- PROBLEM 3 ---------- */

router.post(
  "/photos/new",
  requireLogin,
  upload.single("photo"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          error: "No file uploaded",
        });
      }

      const newPhoto = await Photo.create({
        file_name: req.file.filename,
        user_id: req.session.user._id,
        date_time: new Date(),
        comments: [],
      });

      res.json(newPhoto);
    } catch (err) {
      res.status(500).json({
        error: err.message,
      });
    }
  }
);

module.exports = router;