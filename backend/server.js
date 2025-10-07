const express = require('express');
const cors = require('cors');
const { PythonShell } = require('python-shell');
const path = require('path');
const fs = require('fs');

const app = express();
const port = process.env.PORT || 5001;

app.use(cors({
    origin: [
        'http://192.168.0.99:3000', 
        'http://localhost:3000', 
        'https://spotify-playlist-downloader.vercel.app',
        'https://illuminable-micropaleontological-coletta.ngrok-free.dev',
        'https://spotidl-six.vercel.app'
    ],
    methods: ['GET', 'POST'],
    credentials: true
}));

app.use(express.json());

// Serve songs statically
app.use('/songs', express.static(path.join(__dirname, 'songs')));

// Route to get playlist as individual song URLs
app.get('/playlist', (req, res) => {
    const songsDir = path.join(__dirname, 'songs');

    if (!fs.existsSync(songsDir)) {
        return res.status(500).json({ error: 'Songs directory not found' });
    }

    const files = fs.readdirSync(songsDir).filter(f => f.endsWith('.mp3'));
    if (!files.length) return res.status(404).json({ error: 'No songs found' });

    const baseUrl = process.env.BASE_URL || `http://localhost:${port}`;
    const songUrls = files.map(f => `${baseUrl}/songs/${encodeURIComponent(f)}`);

    res.json({ songs: songUrls });
});

// Route to handle playlist download
app.get('/download/:playlistId', (req, res) => {
    const { playlistId } = req.params;
    console.log(`Download requested for playlist: ${playlistId}`);

    const songsDir = path.join(__dirname, 'songs');

    // Clean up old songs
    if (fs.existsSync(songsDir)) {
        fs.readdirSync(songsDir).forEach(file => {
            if (file.endsWith('.mp3')) fs.unlinkSync(path.join(songsDir, file));
        });
    } else {
        fs.mkdirSync(songsDir, { recursive: true });
    }

    const options = {
        scriptPath: path.join(__dirname, 'src'),
        pythonPath: '/home/mad/projects/Spoti/backend/venv/bin/python',
        args: [playlistId],
        mode: 'text'
    };

    PythonShell.run('main.py', options)
        .then(messages => {
            console.log('Python script finished:', messages);
            res.json({ success: true, message: 'Playlist download completed', logs: messages });
        })
        .catch(err => {
            console.error('Error running Python script:', err);
            res.status(500).json({ success: false, error: 'Failed to download playlist', details: err.message });
        });
});

// Health check
app.get('/health', (req, res) => res.json({ status: 'OK' }));

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
