const express = require('express');
const User = require('../models/User');
const Match = require('../models/Match');
const auth = require('../middleware/auth');

const router = express.Router();

// Get potential matches
router.get('/discover', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const user = await User.findById(req.user.id);
    const skip = (page - 1) * limit;

    // Find users excluding current user, likes, dislikes, and matches
    const excludedUsers = [...user.likes, ...user.dislikes, ...user.matches, user._id];

    const matches = await User.find({
      _id: { $nin: excludedUsers },
      gender: { $in: user.interestedIn },
      age: {
        $gte: user.preferences.ageRange.min,
        $lte: user.preferences.ageRange.max
      },
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: user.location.coordinates
          },
          $maxDistance: user.preferences.distance * 1000 // Convert km to meters
        }
      }
    })
    .select('-password')
    .limit(parseInt(limit))
    .skip(skip)
    .sort({ lastActive: -1 });

    res.json(matches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user profile
router.get('/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Like/dislike user
router.post('/:id/like', auth, async (req, res) => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.user.id;
    const { isLike } = req.body;

    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(targetUserId);

    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (isLike) {
      // Add to likes
      if (!currentUser.likes.includes(targetUserId)) {
        currentUser.likes.push(targetUserId);
      }

      // Check if it's a mutual like
      if (targetUser.likes.includes(currentUserId)) {
        // Create match
        const match = new Match({
          user1: currentUserId,
          user2: targetUserId,
          status: 'accepted'
        });
        await match.save();

        // Add to matches for both users
        currentUser.matches.push(targetUserId);
        targetUser.matches.push(currentUserId);

        await currentUser.save();
        await targetUser.save();

        return res.json({
          message: 'It\'s a match!',
          isMatch: true,
          match
        });
      }
    } else {
      // Add to dislikes
      if (!currentUser.dislikes.includes(targetUserId)) {
        currentUser.dislikes.push(targetUserId);
      }
    }

    await currentUser.save();
    res.json({
      message: isLike ? 'User liked' : 'User disliked',
      isMatch: false
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Upload profile photo
router.post('/upload-photo', auth, async (req, res) => {
  try {
    // This would integrate with AWS S3 or similar service
    // For now, we'll simulate the upload
    
    const { photoUrl, isProfile } = req.body;
    
    if (!photoUrl) {
      return res.status(400).json({ message: 'Photo URL is required' });
    }

    const user = await User.findById(req.user.id);
    
    if (isProfile) {
      // Remove profile flag from other photos
      user.photos.forEach(photo => photo.isProfile = false);
    }

    user.photos.push({
      url: photoUrl,
      isProfile: isProfile || false
    });

    await user.save();
    res.json(user.photos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update location
router.put('/location', auth, async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        location: {
          type: 'Point',
          coordinates: [longitude, latitude]
        }
      },
      { new: true }
    ).select('-password');

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;