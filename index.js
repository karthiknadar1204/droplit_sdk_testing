import express from 'express';
import { DropkitClient } from "dropkit-sdk";
import multer from 'multer';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = 3005;

const upload = multer({ storage: multer.memoryStorage() });

const client = new DropkitClient({
  apiKey: process.env.DROPKIT_API_KEY,
});

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.post('/upload', upload.array('files'), async (req, res) => {
  try {
    const files = req.files;
    
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }


    const processedFiles = files.map(file => {

      const buffer = file.buffer;
      buffer.name = file.originalname;
      buffer.type = file.mimetype;
      buffer.size = file.size;
      return buffer;
    });

    console.log('Uploading files:', processedFiles.map(f => ({ name: f.name, type: f.type, size: f.size })));
    
    const result = await client.uploadFiles(processedFiles);
    console.log('Upload result:', result);
    
    res.json({
      success: true,
      files: result.data 
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ 
      error: 'Upload failed',
      details: error.message,
      errorCode: error.errorCode 
    });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
