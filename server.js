const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// In-memory storage (replace with database if needed)
let users = [];
let blogs = [];
let blogIdCounter = 1;

// Routes

// Signup
app.post('/signup', (req, res) => {
  const { user_id, password, name, age, occupation, city } = req.body;
  
  if (users.find(u => u.user_id === user_id)) {
    return res.status(400).json({ success: false, message: 'User already exists' });
  }
  
  const newUser = { user_id, password, name, age, occupation, city };
  users.push(newUser);
  
  res.json({ success: true, message: 'User created successfully' });
});

// Signin
app.post('/signin', (req, res) => {
  const { user_id, password } = req.body;
  
  const user = users.find(u => u.user_id === user_id && u.password === password);
  
  if (user) {
    const { password, ...userWithoutPassword } = user;
    res.json({ success: true, user: userWithoutPassword });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

// Get all blogs
app.get('/blogs', (req, res) => {
  res.json({ success: true, blogs });
});

// Get user's blogs
app.get('/blogs/user/:user_id', (req, res) => {
  const userBlogs = blogs.filter(blog => blog.author === req.params.user_id);
  res.json({ success: true, blogs: userBlogs });
});

// Create blog
app.post('/blogs', (req, res) => {
  const { title, body, author, authorName } = req.body;
  
  if (!title || !body || !author) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }
  
  const newBlog = {
    id: blogIdCounter++,
    title,
    body,
    author,
    authorName,
    createdAt: new Date().toISOString()
  };
  
  blogs.push(newBlog);
  res.json({ success: true, blog: newBlog });
});

// Update blog
app.put('/blogs/:id', (req, res) => {
  const blogId = parseInt(req.params.id);
  const { title, body, user_id } = req.body;
  
  const blogIndex = blogs.findIndex(b => b.id === blogId);
  
  if (blogIndex === -1) {
    return res.status(404).json({ success: false, message: 'Blog not found' });
  }
  
  // Check if user is the author
  if (blogs[blogIndex].author !== user_id) {
    return res.status(403).json({ success: false, message: 'Unauthorized' });
  }
  
  blogs[blogIndex] = { ...blogs[blogIndex], title, body };
  res.json({ success: true, blog: blogs[blogIndex] });
});

// Delete blog
app.delete('/blogs/:id', (req, res) => {
  const blogId = parseInt(req.params.id);
  const { user_id } = req.body;
  
  const blogIndex = blogs.findIndex(b => b.id === blogId);
  
  if (blogIndex === -1) {
    return res.status(404).json({ success: false, message: 'Blog not found' });
  }
  
  // Check if user is the author
  if (blogs[blogIndex].author !== user_id) {
    return res.status(403).json({ success: false, message: 'Unauthorized' });
  }
  
  blogs.splice(blogIndex, 1);
  res.json({ success: true, message: 'Blog deleted' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});