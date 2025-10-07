const express = require('express');
const cors = require('cors');
const { PythonShell } = require('python-shell');
const path = require('path');
const fs = require('fs');
const archiver = require('archiver');

const app = express();
const port = 5001;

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

// Route to get playlist as ZIP
app.get('/playlist', (req, res) => {
  const songsDir = path.join(__dirname,'songs');
  
  // Check if songs directory exists
  if (!fs.existsSync(songsDir)) {
    console.error('Songs directory does not exist');
    return res.status(500).json({ error: 'Songs directory not found' });
  }

  // Create a ZIP file
  const archive = archiver('zip', {
    zlib: { level: 9 } // Maximum compression
  });

  // Set the response headers
  res.attachment('playlist.zip');

  // Pipe the archive to the response
  archive.pipe(res);

  // Read the songs directory
  fs.readdir(songsDir, (err, files) => {
    if (err) {
      console.error('Error reading songs directory:', err);
      return res.status(500).json({ error: 'Error reading songs directory' });
    }
    
    // Check if there are any MP3 files
    const mp3Files = files.filter(file => file.endsWith('.mp3'));
    if (mp3Files.length === 0) {
      return res.status(404).json({ error: 'No songs found to download' });
    }

    // Add each MP3 file to the archive
    files.forEach(file => {
      if (file.endsWith('.mp3')) {
        const filePath = path.join(songsDir, file);
        archive.file(filePath, { name: file });
      }
    });

    // Finalize the archive
    archive.finalize();
  });
});


// Route to handle playlist download
app.get('/download/:playlistId', (req, res) => {
    const { playlistId } = req.params;
    console.log(`Download requested for playlist: ${playlistId}`);
    
    // Clean up old songs before starting new download
    const songsDir = path.join(__dirname, 'songs');
    if (fs.existsSync(songsDir)) {
        try {
            fs.readdirSync(songsDir).forEach((file) => {
                const filePath = path.join(songsDir, file);
                if (file.endsWith('.mp3')) {
                    fs.unlinkSync(filePath);
                    console.log(`Removed old file: ${file}`);
                }
            });
        } catch (err) {
            console.error('Error cleaning up old files:', err);
        }
    }
    
    // Create songs directory if it doesn't exist
    if (!fs.existsSync(songsDir)) {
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
            res.json({ 
                success: true, 
                message: 'Playlist download completed',
                logs: messages 
            });
        })
        .catch(err => {
            console.error('Error running Python script:', err);
            res.status(500).json({ 
                success: false, 
                error: 'Failed to download playlist',
                details: err.message 
            });
        });
});

// Route to check server status
app.get('/health', (req, res) => {
    res.json({ status: 'OK' });
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});


