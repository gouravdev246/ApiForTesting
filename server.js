import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());

// Serves files in 'public/images' at '/images/...'
app.use('/images', express.static(path.join(__dirname, 'public', 'images')));

app.get('/' , (req , res)=>{
    res.send({message : "Welcome to the Image API" , routes : ["/api/images", "/api/images/:filename"]})
})

// GET endpoint to fetch all images
app.get('/api/images', (req, res) => {
    const IMAGE_FOLDER = path.join(__dirname, 'public', 'images');

    try {
        const files = fs.readdirSync(IMAGE_FOLDER);
        const images = [];

        for (const file of files) {
            const lowerFile = file.toLowerCase();
            if (lowerFile.endsWith('.png') || lowerFile.endsWith('.jpg') || lowerFile.endsWith('.jpeg') || lowerFile.endsWith('.webp')) {
                images.push({
                    name: file,
                    url: `${req.protocol}://${req.get('host')}/images/${file}`
                });
            }
        }

        res.json({
            count: images.length,
            images: images
        });
    } catch (err) {
        res.status(500).json({ error: "Failed to read images folder" });
    }
});

// GET endpoint to fetch an image by filename
app.get('/api/images/:filename', (req, res) => {
    const { filename } = req.params;
    const imagePath = path.join(__dirname, 'public', 'images', filename);

    res.sendFile(imagePath, (err) => {
        if (err) {
            res.status(404).json({ error: "Image not found" });
        }
    });
});

app.get('/api/users' , (req , res)=>{
    try {
        const users = JSON.parse(fs.readFileSync(path.join(__dirname, 'user.json'), 'utf8'));
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: "Failed to read users file" });
    }
})

app.listen(3000, () => {
    console.log("Server is running on port 3000");
});
