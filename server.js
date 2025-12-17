const express = require('express');
const mongoose = require('mongoose');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const rateLimit = require('express-rate-limit');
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

// Rate limiting
const pulseRateLimit = rateLimit({
windowMs: 60 * 1000, // 10 seconds

    max: 100,
    message: { error: 'Too many pulses created. Please wait 2 minutes.' }
});

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/localpulse', {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => {
    console.log('✅ Connected to MongoDB');
}).catch(err => {
    console.error('❌ MongoDB connection error:', err);
});

// Pulse Schema
const PulseSchema = new mongoose.Schema({
    message: { 
        type: String, 
        required: true, 
        maxlength: 140,
        trim: true
    },
    category: { 
        type: String, 
        enum: ['Event', 'Alert', 'Community'], 
        required: true 
    },
    latitude: { 
        type: Number, 
        required: true 
    },
    longitude: { 
        type: Number, 
        required: true 
    },
    createdAt: { 
        type: Date, 
        default: Date.now, 
        expires: 3600 // 1 hour expiry
    },
    ipAddress: String
});

const Pulse = mongoose.model('Pulse', PulseSchema);

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// GET /api/pulses - Fetch active pulses
app.get('/api/pulses', async (req, res) => {
    try {
        const pulses = await Pulse.find()
            .sort({ createdAt: -1 })
            .limit(100);
        
        res.json(pulses);
    } catch (error) {
        console.error('Error fetching pulses:', error);
        res.status(500).json({ error: 'Failed to fetch pulses' });
    }
});

// POST /api/pulses - Create new pulse
app.post('/api/pulses', async (req, res) => {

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
        
        const ipAddress = req.ip || req.connection.remoteAddress;
        
        const pulse = new Pulse({
            message: message.trim(),
            category,
            latitude,
            longitude,
            ipAddress
        });
        
        await pulse.save();
        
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
setInterval(async () => {
    try {
        const expiredPulses = await Pulse.find({ 
            createdAt: { $lte: new Date(Date.now() - 3600000) } // 1 hour ago
        });
        
        if (expiredPulses.length > 0) {
            await Pulse.deleteMany({ 
                _id: { $in: expiredPulses.map(p => p._id) } 
            });
            
            expiredPulses.forEach(pulse => {
                io.emit('expiredPulse', pulse._id);
            });
            
            console.log(`🧹 Cleaned up ${expiredPulses.length} expired pulses`);
        }
        
    } catch (error) {
        console.error('Error during cleanup:', error);
    }
}, 30000);

// Error handling
app.use((error, req, res, next) => {
    console.error('Unhandled error:', error);
    res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🚀 LocalPulse server running on port ${PORT}`);
    console.log(`📍 Visit http://localhost:${PORT}`);
});