const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_FILE = path.join(__dirname, 'data', 'questions.json');

app.use(cors());
app.use(bodyParser.json());

// Helper to read data
const readData = () => {
  if (!fs.existsSync(DATA_FILE)) {
    return [];
  }
  const data = fs.readFileSync(DATA_FILE);
  return JSON.parse(data);
};

// Helper to write data
const writeData = (data) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
};

// GET all questions
app.get('/api/questions', (req, res) => {
  try {
    const questions = readData();
    // Sort by createdAt desc
    questions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(questions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to read data' });
  }
});

// POST a new question
app.post('/api/questions', (req, res) => {
  try {
    const { title, description, code, tags } = req.body;
    if (!title || !code) {
      return res.status(400).json({ error: 'Title and code are required' });
    }

    const questions = readData();
    const newQuestion = {
      id: Date.now(),
      title,
      description: description || '',
      code,
      tags: tags || [],
      createdAt: new Date().toISOString()
    };

    questions.push(newQuestion);
    writeData(questions);
    res.status(201).json(newQuestion);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save data' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
