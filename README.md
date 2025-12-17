# 🗺️ LocalPulse @ KPRIET

A real-time hyperlocal event mapping application for college campuses. Students can create, view, and interact with location-based events, alerts, and community updates in real-time.

![LocalPulse Screenshot](https://via.placeholder.com/800x400/3b82f6/ffffff?text=LocalPulse+Campus+Map)

## ✨ Features

- **Real-time Map**: Interactive Leaflet.js map with satellite/street view toggle
- **Live Updates**: Socket.io powered real-time pulse creation and expiry
- **Smart Filtering**: Filter by Event 🎉, Alert ⚠️, or Community 💬 categories
- **Auto-Expiry**: Pulses automatically disappear after 1 hour
- **Modern UI**: Beautiful glass effects, gradients, and animations
- **Mobile Responsive**: Optimized for all devices
- **Rate Limiting**: Prevents spam (1 pulse per 2 minutes)
- **Live Counter**: Shows active pulses in real-time

## 🚀 Quick Start

### Prerequisites
- Node.js (v16+)
- MongoDB (optional - uses in-memory storage by default)

### Installation

1. **Clone the repository:**
```bash
git clone https://github.com/yourusername/localpulse-kpriet.git
cd localpulse-kpriet
```

2. **Install dependencies:**
```bash
npm install
```

3. **Run the application:**
```bash
# For development (with in-memory storage)
node server-simple.js

# For production (with MongoDB)
node server.js
```

4. **Open browser:**
```
http://localhost:4000
```

## 🏗️ Architecture

### Frontend
- **Framework**: Vanilla JavaScript (ES6+)
- **Styling**: Tailwind CSS with custom animations
- **Maps**: Leaflet.js with Esri satellite imagery
- **Real-time**: Socket.io-client
- **Icons**: Font Awesome 6

### Backend
- **Runtime**: Node.js + Express.js
- **Database**: MongoDB with Mongoose (optional)
- **Real-time**: Socket.io
- **Storage**: In-memory for development, MongoDB for production

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Serve main application |
| GET | `/api/pulses` | Get all active pulses |
| POST | `/api/pulses` | Create new pulse |

## 🎨 UI Features

- **Glass Effect Design** - Modern frosted glass aesthetics
- **Gradient Backgrounds** - Beautiful blue gradients
- **Pulse Animations** - Markers glow and animate
- **Smooth Transitions** - 300ms ease transitions
- **Responsive Layout** - Mobile-first design
- **Live Pulse Counter** - Real-time statistics

## 🔧 Configuration

### Environment Variables
```bash
PORT=4000                    # Server port
MONGODB_URI=mongodb://...    # MongoDB connection (optional)
```

### Rate Limiting
- **Pulse Creation**: 1 per 2 minutes per IP
- **Message Length**: 140 characters max
- **Auto-Expiry**: 1 hour

## 📱 Mobile Features

- **Touch Optimized**: Easy map interaction
- **Floating Action Button**: Quick pulse creation
- **Responsive Design**: Works on all screen sizes
- **Smooth Animations**: Optimized for mobile performance

## 🚀 Deployment

### Frontend (Vercel)
```bash
vercel --prod
```

### Backend (Render/Heroku)
```bash
git push heroku main
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Leaflet.js**: Interactive maps
- **Socket.io**: Real-time communication
- **Tailwind CSS**: Styling framework
- **Font Awesome**: Beautiful icons
- **KPRIET**: Campus inspiration

---

**Built with ❤️ for KPRIET Campus Community**

## 📞 Contact

- **Developer**: Your Name
- **Email**: your.email@example.com
- **GitHub**: [@yourusername](https://github.com/yourusername)

---

⭐ **Star this repo if you found it helpful!**