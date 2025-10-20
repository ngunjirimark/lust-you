import React, { useState, useEffect, useRef } from 'react';
import TinderCard from 'react-tinder-card';
import { userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import '../styles/DiscoverScreen.css';

const DiscoverScreen = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lastDirection, setLastDirection] = useState();
  const { user } = useAuth();
  const currentIndexRef = useRef(currentIndex);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await userAPI.getDiscoverUsers();
      setUsers(response.data);
      setCurrentIndex(response.data.length - 1);
    } catch (error) {
      console.error('Failed to load users:', error);
      alert('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (userId, isLike) => {
    try {
      const response = await userAPI.likeUser(userId, isLike);
      
      if (response.data.isMatch) {
        const targetUser = users.find(u => u._id === userId);
        alert(`It's a Match! 🎉\nYou and ${targetUser.name} have liked each other!`);
      }
    } catch (error) {
      console.error('Error liking user:', error);
    }
  };

  const swiped = (direction, userId, index) => {
    setLastDirection(direction);
    const isLike = direction === 'right';
    handleLike(userId, isLike);
    setCurrentIndex(index - 1);
  };

  const outOfFrame = (name, idx) => {
    console.log(`${name} (${idx}) left the screen!`);
    currentIndexRef.current = idx - 1;
  };

  const swipe = async (dir) => {
    if (currentIndex >= 0 && currentIndex < users.length) {
      const userId = users[currentIndex]._id;
      const isLike = dir === 'right';
      await handleLike(userId, isLike);
      // The card will be swiped by the button click
    }
  };

  if (loading) {
    return (
      <div className="discover-container">
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="discover-container">
      <h1 className="discover-title">Discover</h1>
      
      {users.length === 0 ? (
        <div className="empty-container">
          <p className="empty-text">No more users to discover!</p>
          <button className="refresh-button" onClick={loadUsers}>
            Refresh
          </button>
        </div>
      ) : (
        <>
          <div className="card-container">
            {users.map((user, index) => (
              <TinderCard
                key={user._id}
                onSwipe={(dir) => swiped(dir, user._id, index)}
                onCardLeftScreen={() => outOfFrame(user.name, index)}
                preventSwipe={['up', 'down']}
                className="swipe"
              >
                <div className="card">
                  <div
                    className="card-image"
                    style={{
                      backgroundImage: `url(${
                        user.photos?.[0]?.url ||
                        'https://via.placeholder.com/400x600/FF6B9D/FFFFFF?text=No+Photo'
                      })`,
                    }}
                  />
                  <div className="card-info">
                    <h2 className="card-name">
                      {user.name}, {user.age}
                    </h2>
                    <p className="card-bio">{user.bio || 'No bio yet'}</p>
                    <p className="card-location">
                      📍 {user.location?.coordinates?.[0]?.toFixed(2) || 'Unknown'} miles away
                    </p>
                  </div>
                </div>
              </TinderCard>
            ))}
          </div>
          
          <div className="buttons-container">
            <button
              className="action-button dislike-button"
              onClick={() => swipe('left')}
              disabled={currentIndex < 0}
            >
              👎
            </button>
            
            <button
              className="action-button like-button"
              onClick={() => swipe('right')}
              disabled={currentIndex < 0}
            >
              👍
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default DiscoverScreen;