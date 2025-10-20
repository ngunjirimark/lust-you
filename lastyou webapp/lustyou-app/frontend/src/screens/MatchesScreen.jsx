import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { messageAPI } from '../services/api';
import '../styles/MatchesScreen.css';

const MatchesScreen = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = async () => {
    try {
      const response = await messageAPI.getUserMatches();
      setMatches(response.data);
    } catch (error) {
      console.error('Failed to load matches:', error);
      alert('Failed to load matches');
    } finally {
      setLoading(false);
    }
  };

  const handleMatchClick = (match) => {
    navigate(`/chat/${match._id}`);
  };

  if (loading) {
    return (
      <div className="matches-container">
        <div className="loading-container">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="matches-container">
      <h1 className="matches-title">Your Matches</h1>
      
      {matches.length === 0 ? (
        <div className="empty-container">
          <p className="empty-text">No matches yet!</p>
          <p className="empty-subtext">Start swiping to find your perfect match</p>
          <button className="discover-button" onClick={() => navigate('/discover')}>
            Go to Discover
          </button>
        </div>
      ) : (
        <div className="matches-list">
          {matches.map((match) => (
            <div
              key={match._id}
              className="match-card"
              onClick={() => handleMatchClick(match)}
            >
              <div className="match-avatar">
                <img
                  src={
                    match.user?.photos?.[0]?.url ||
                    'https://via.placeholder.com/100/FF6B9D/FFFFFF?text=No+Photo'
                  }
                  alt={match.user?.name}
                />
              </div>
              <div className="match-info">
                <h3 className="match-name">{match.user?.name}</h3>
                <p className="match-last-message">
                  {match.lastMessage?.content || 'Start chatting!'}
                </p>
              </div>
              {match.unreadCount > 0 && (
                <div className="unread-badge">{match.unreadCount}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MatchesScreen;