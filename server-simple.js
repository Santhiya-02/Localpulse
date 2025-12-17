const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// In-memory storage (for testing without MongoDB)
let pulses = [];
let pulseIdCounter = 1;

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// GET /api/pulses - Fetch active pulses
app.get('/api/pulses', (req, res) => {
    // Filter out expired pulses (older than 1 hour)
    const now = Date.now();
    const activePulses = pulses.filter(pulse => {
        return (now - new Date(pulse.createdAt).getTime()) < 3600000; // 1 hour
    });
    
    res.json(activePulses);
});

// POST /api/pulses - Create new pulse
app.post('/api/pulses', (req, res) => {
    try {
        const { message, category, latitude, longitude } = req.body;
        
        // Validation
        if (!message || !category || latitude === undefined || longitude === undefined) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        
        if (typeof latitude !== 'number' || typeof longitude !== 'number') {
            return res.status(400).json({ error: 'Invalid coordinates' });
        }
        
        if (message.length > 140) {
            return res.status(400).json({ error: 'Message too long (max 140 characters)' });
        }
        
        if (!['Event', 'Alert', 'Community'].includes(category)) {
            return res.status(400).json({ error: 'Invalid category' });
        }
        
        const pulse = {
            _id: pulseIdCounter++,
            message: message.trim(),
            category,
            latitude,
            longitude,
            createdAt: new Date(),
            ipAddress: req.ip || req.connection.remoteAddress
        };
        
        pulses.push(pulse);
        
        // Broadcast to all connected clients
        io.emit('newPulse', pulse);
        
        console.log(`✅ New ${category} pulse created: "${message}"`);
        
        res.json({ success: true, pulse });
    } catch (error) {
        console.error('Error creating pulse:', error);
        res.status(500).json({ error: 'Failed to create pulse' });
    }
});

// Socket.io connection handling
io.on('connection', (socket) => {
    console.log(`👤 User connected: ${socket.id}`);
    
    socket.on('disconnect', () => {
        console.log(`👋 User disconnected: ${socket.id}`);
    });
});

// Cleanup expired pulses every 30 seconds
setInterval(() => {
    const now = Date.now();
    const expiredPulses = pulses.filter(pulse => {
        return (now - new Date(pulse.createdAt).getTime()) >= 3600000; // 1 hour
    });
    
    if (expiredPulses.length > 0) {
        // Remove expired pulses
        pulses = pulses.filter(pulse => {
            return (now - new Date(pulse.createdAt).getTime()) < 3600000;
        });
        
        // Notify clients
        expiredPulses.forEach(pulse => {
            io.emit('expiredPulse', pulse._id);
        });
        
        console.log(`🧹 Cleaned up ${expiredPulses.length} expired pulses`);
    }
}, 30000);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
    console.log(`🚀 LocalPulse server running on port ${PORT}`);
    console.log(`📍 Visit http://localhost:${PORT}`);
    console.log(`💾 Using in-memory storage (no MongoDB required)`);
});