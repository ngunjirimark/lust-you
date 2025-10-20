# LustYou - React Web Frontend

This is the web version of the LustYou dating app, converted from React Native to React using Vite.

## 🚀 Features

- **User Authentication**: Login and registration with JWT tokens
- **Discover Screen**: Swipe through potential matches with Tinder-like card interface
- **Real-time Messaging**: Chat with your matches using Socket.io
- **Matches Screen**: View all your matches in one place
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## 📋 Prerequisites

- Node.js 16 or higher
- npm or yarn
- Backend API running (see backend README)

## 🛠️ Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

3. Update the `.env` file with your backend API URL:
```
VITE_API_URL=http://localhost:6000/api
VITE_SOCKET_URL=http://localhost:6000
```

## 🏃 Running the Application

### Development Mode
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Production Build
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/        # Reusable components
│   │   └── Navigation.jsx # Navigation bar
│   ├── context/          # React context providers
│   │   └── AuthContext.jsx
│   ├── screens/          # Main screen components
│   │   ├── LoginScreen.jsx
│   │   ├── RegisterScreen.jsx
│   │   ├── DiscoverScreen.jsx
│   │   ├── MatchesScreen.jsx
│   │   └── ChatScreen.jsx
│   ├── services/         # API and Socket services
│   │   ├── api.js
│   │   └── socket.js
│   ├── styles/           # CSS files
│   │   ├── LoginScreen.css
│   │   ├── RegisterScreen.css
│   │   ├── DiscoverScreen.css
│   │   ├── MatchesScreen.css
│   │   ├── ChatScreen.css
│   │   └── Navigation.css
│   ├── App.jsx           # Main app component
│   ├── App.css           # Global styles
│   └── main.jsx          # Entry point
├── .env                  # Environment variables
├── .env.example          # Example environment variables
├── package.json          # Dependencies
└── vite.config.js        # Vite configuration
```

## 🔑 Key Technologies

- **React 19**: UI library
- **React Router DOM**: Client-side routing
- **Vite**: Build tool and dev server
- **Axios**: HTTP client for API calls
- **Socket.io Client**: Real-time messaging
- **React Tinder Card**: Swipeable card component

## 🎨 Features Implemented

### Authentication
- Login with email and password
- User registration with validation
- JWT token storage in localStorage
- Protected routes with authentication checks

### Discover Screen
- Swipeable card interface using react-tinder-card
- Like/dislike functionality
- Match notifications
- Automatic loading of new users

### Matches Screen
- List of all matches
- Click to open chat
- Unread message indicators

### Chat Screen
- Real-time messaging with Socket.io
- Message history
- Timestamp display
- Auto-scroll to latest message

### Navigation
- Responsive navigation bar
- Active route highlighting
- Logout functionality

## 🔄 Conversion from React Native

This project was converted from React Native to React Web. Key changes include:

1. **Components**:
   - `View` → `div`
   - `Text` → `span`, `p`, `h1-h6`
   - `TouchableOpacity` → `button`
   - `Image` → `img`
   - `TextInput` → `input`
   - `ScrollView` → `div` with overflow

2. **Navigation**:
   - React Navigation → React Router DOM
   - Stack Navigator → Routes and Route components

3. **Storage**:
   - AsyncStorage → localStorage

4. **Styling**:
   - StyleSheet → CSS files
   - Flexbox remains the same

5. **Swiper**:
   - react-native-deck-swiper → react-tinder-card

## 🐛 Troubleshooting

### Port Already in Use
If port 5173 is already in use, you can specify a different port:
```bash
npm run dev -- --port 3000
```

### API Connection Issues
Make sure the backend server is running and the `.env` file has the correct API URL.

### Socket.io Connection Issues
Verify that the `VITE_SOCKET_URL` in `.env` matches your backend server URL.

## 📝 License

ISC

## 👥 Authors

LustYou Team