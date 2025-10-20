const express = require('express');
const Message = require('../models/Message');
const Match = require('../models/Match');
const auth = require('../middleware/auth');

const router = express.Router();

// Send message
router.post('/', auth, async (req, res) => {
  try {
    const { matchId, content, type = 'text' } = req.body;

    if (!matchId || !content) {
      return res.status(400).json({ message: 'Match ID and content are required' });
    }

    // Verify user is part of the match
    const match = await Match.findById(matchId);
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    if (!match.user1.equals(req.user.id) && !match.user2.equals(req.user.id)) {
      return res.status(403).json({ message: 'Not authorized to send messages in this match' });
    }

    const message = new Message({
      match: matchId,
      sender: req.user.id,
      content,
      type
    });

    await message.save();

    // Update last message in match
    match.lastMessage = message._id;
    
    // Update unread count
    const otherUser = match.user1.equals(req.user.id) ? match.user2 : match.user1;
    if (!match.unreadCount) {
      match.unreadCount = new Map();
    }
    match.unreadCount.set(otherUser.toString(), (match.unreadCount.get(otherUser.toString()) || 0) + 1);
    
    await match.save();

    // Populate sender info
    await message.populate('sender', 'name photos');

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get messages for a match
router.get('/:matchId', auth, async (req, res) => {
  try {
    const { matchId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    // Verify user is part of the match
    const match = await Match.findById(matchId);
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    if (!match.user1.equals(req.user.id) && !match.user2.equals(req.user.id)) {
      return res.status(403).json({ message: 'Not authorized to view messages in this match' });
    }

    const skip = (page - 1) * limit;
    
    const messages = await Message.find({ match: matchId })
      .populate('sender', 'name photos')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    // Mark messages as read
    await Message.updateMany(
      { 
        match: matchId, 
        sender: { $ne: req.user.id },
        isRead: false 
      },
      { isRead: true }
    );

    // Reset unread count for this user
    if (match.unreadCount && match.unreadCount.get(req.user.id.toString())) {
      match.unreadCount.set(req.user.id.toString(), 0);
      await match.save();
    }

    res.json(messages.reverse());
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user's matches
router.get('/matches/user', auth, async (req, res) => {
  try {
    const matches = await Match.find({
      $or: [
        { user1: req.user.id },
        { user2: req.user.id }
      ],
      status: 'accepted'
    })
    .populate('user1', 'name photos lastActive')
    .populate('user2', 'name photos lastActive')
    .populate('lastMessage')
    .sort({ updatedAt: -1 });

    // Filter out current user from populated data
    const formattedMatches = matches.map(match => {
      const otherUser = match.user1._id.equals(req.user.id) ? match.user2 : match.user1;
      const unreadCount = match.unreadCount ? match.unreadCount.get(req.user.id.toString()) || 0 : 0;
      
      return {
        id: match._id,
        user: otherUser,
        lastMessage: match.lastMessage,
        unreadCount,
        updatedAt: match.updatedAt
      };
    });

    res.json(formattedMatches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;