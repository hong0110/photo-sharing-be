const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");

const router = express.Router();

// /photosOfUser/:id
router.get("/photosOfUser/:id", async (req, res) => {
  try {
    const userId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: "Invalid user id" });
    }

    const photos = await Photo.find({ user_id: userId });

    const result = [];

    for (const photo of photos) {
      const photoObj = {
        _id: photo._id,
        file_name: photo.file_name,
        date_time: photo.date_time,
        comments: [],
      };

      for (const comment of photo.comments) {
        const user = await User.findById(comment.user_id).select(
          "_id first_name last_name"
        );

        photoObj.comments.push({
          _id: comment._id,
          comment: comment.comment,
          date_time: comment.date_time,
          user: user,
        });
      }

      result.push(photoObj);
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;