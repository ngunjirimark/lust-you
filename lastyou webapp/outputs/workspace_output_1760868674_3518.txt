import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Swiper from 'react-native-deck-swiper';
import { userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const { width, height } = Dimensions.get('window');

const DiscoverScreen = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await userAPI.getDiscoverUsers();
      setUsers(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (cardIndex, isLike) => {
    if (cardIndex >= users.length) return;

    const targetUser = users[cardIndex];
    try {
      const response = await userAPI.likeUser(targetUser._id, isLike);
      
      if (response.data.isMatch) {
        Alert.alert(
          'It\'s a Match! 🎉',
          `You and ${targetUser.name} have liked each other!`,
          [{ text: 'Awesome!' }]
        );
      }
    } catch (error) {
      console.error('Error liking user:', error);
    }
  };

  const renderCard = (user) => {
    return (
      <View style={styles.card}>
        <Image
          source={{ 
            uri: user.photos?.[0]?.url || 
                 'https://via.placeholder.com/400x600/FF6B9D/FFFFFF?text=No+Photo'
          }}
          style={styles.cardImage}
        />
        <View style={styles.cardInfo}>
          <Text style={styles.name}>{user.name}, {user.age}</Text>
          <Text style={styles.bio}>{user.bio || 'No bio yet'}</Text>
          <Text style={styles.location}>
            📍 {user.location?.coordinates?.[0]?.toFixed(2) || 'Unknown'} miles away
          </Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF6B9D" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Discover</Text>
      
      {users.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No more users to discover!</Text>
          <TouchableOpacity style={styles.refreshButton} onPress={loadUsers}>
            <Text style={styles.refreshText}>Refresh</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <Swiper
          cards={users}
          renderCard={renderCard}
          onSwipedLeft={(cardIndex) => handleLike(cardIndex, false)}
          onSwipedRight={(cardIndex) => handleLike(cardIndex, true)}
          cardIndex={currentIndex}
          backgroundColor="#f5f5f5"
          stackSize={3}
          stackScale={10}
          stackSeparation={14}
          animateOverlayLabelsOpacity
          animateCardOpacity
          overlayLabels={{
            left: {
              title: 'NOPE',
              style: {
                label: {
                  backgroundColor: 'red',
                  color: 'white',
                  fontSize: 24,
                },
                wrapper: {
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                  justifyContent: 'flex-start',
                  marginTop: 30,
                  marginLeft: -30,
                },
              },
            },
            right: {
              title: 'LIKE',
              style: {
                label: {
                  backgroundColor: '#4CAF50',
                  color: 'white',
                  fontSize: 24,
                },
                wrapper: {
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  justifyContent: 'flex-start',
                  marginTop: 30,
                  marginLeft: 30,
                },
              },
            },
          }}
        />
      )}
      
      <View style={styles.buttonsContainer}>
        <TouchableOpacity
          style={[styles.button, styles.dislikeButton]}
          onPress={() => handleLike(currentIndex, false)}
        >
          <Text style={styles.buttonText}>👎</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.button, styles.likeButton]}
          onPress={() => handleLike(currentIndex, true)}
        >
          <Text style={styles.buttonText}>👍</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FF6B9D',
    textAlign: 'center',
    marginVertical: 20,
  },
  card: {
    width: width * 0.9,
    height: height * 0.7,
    borderRadius: 20,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardImage: {
    width: '100%',
    height: '70%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  cardInfo: {
    padding: 20,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  bio: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  location: {
    fontSize: 14,
    color: '#999',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
  },
  refreshButton: {
    backgroundColor: '#FF6B9D',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  refreshText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 20,
  },
  button: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  dislikeButton: {
    backgroundColor: '#FF5252',
  },
  likeButton: {
    backgroundColor: '#4CAF50',
  },
  buttonText: {
    fontSize: 24,
  },
});

export default DiscoverScreen;