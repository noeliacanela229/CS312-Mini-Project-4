import React, { useState, useEffect } from 'react';
import { AlertCircle, Edit2, Trash2, User, LogOut, Home, FileText } from 'lucide-react';

const API_URL = 'http://localhost:8000';

function App() {
  const [currentPage, setCurrentPage] = useState('signin');
  const [currentUser, setCurrentUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [editingPost, setEditingPost] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (currentUser) {
      fetchPosts();
    }
  }, [currentUser]);

  const fetchPosts = async () => {
    try {
      const response = await fetch(`${API_URL}/blogs`);
      const data = await response.json();
      if (data.success) {
        setPosts(data.blogs);
      }
    } catch (err) {
      setError('Failed to fetch posts');
    }
  };

  const handleSignup = async (userData) => {
    try {
      const response = await fetch(`${API_URL}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      const data = await response.json();
      
      if (data.success) {
        setSuccess('Account created successfully! Please sign in.');
        setTimeout(() => {
          setCurrentPage('signin');
          setSuccess('');
        }, 1500);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Signup failed');
    }
  };

  const handleSignin = async (credentials) => {
    try {
      const response = await fetch(`${API_URL}/signin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      const data = await response.json();
      
      if (data.success) {
        setCurrentUser(data.user);
        setCurrentPage('home');
        setSuccess('Signed in successfully!');
        setTimeout(() => setSuccess(''), 2000);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Signin failed');
    }
  };

  const handleCreatePost = async (postData) => {
    try {
      const response = await fetch(`${API_URL}/blogs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...postData,
          author: currentUser.user_id,
          authorName: currentUser.name
        })
      });
      const data = await response.json();
      
      if (data.success) {
        setPosts([...posts, data.blog]);
        setSuccess('Post created successfully!');
        setTimeout(() => setSuccess(''), 2000);
      }
    } catch (err) {
      setError('Failed to create post');
    }
  };

  const handleUpdatePost = async (postId, updatedData) => {
    try {
      const response = await fetch(`${API_URL}/blogs/${postId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...updatedData,
          user_id: currentUser.user_id
        })
      });
      const data = await response.json();
      
      if (data.success) {
        setPosts(posts.map(post => post.id === postId ? data.blog : post));
        setEditingPost(null);
        setSuccess('Post updated successfully!');
        setTimeout(() => setSuccess(''), 2000);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to update post');
    }
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    
    try {
      const response = await fetch(`${API_URL}/blogs/${postId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: currentUser.user_id })
      });
      const data = await response.json();
      
      if (data.success) {
        setPosts(posts.filter(post => post.id !== postId));
        setSuccess('Post deleted successfully!');
        setTimeout(() => setSuccess(''), 2000);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to delete post');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentPage('signin');
    setPosts([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {currentUser && (
        <nav className="bg-white shadow-md">
          <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold text-indigo-600">BlogApp</h1>
            <div className="flex gap-4 items-center">
              <button
                onClick={() => setCurrentPage('home')}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-indigo-600 transition"
              >
                <Home size={20} />
                Home
              </button>
              <button
                onClick={() => setCurrentPage('profile')}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-indigo-600 transition"
              >
                <User size={20} />
                My Profile
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
              >
                <LogOut size={20} />
                Logout
              </button>
            </div>
          </div>
        </nav>
      )}

      {(error || success) && (
        <div className="max-w-6xl mx-auto px-4 mt-4">
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded flex items-center gap-2">
              <AlertCircle size={20} />
              {error}
              <button onClick={() => setError('')} className="ml-auto font-bold">×</button>
            </div>
          )}
          {success && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
              {success}
            </div>
          )}
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 py-8">
        {currentPage === 'signup' && <SignupPage onSignup={handleSignup} onSwitchToSignin={() => setCurrentPage('signin')} />}
        {currentPage === 'signin' && <SigninPage onSignin={handleSignin} onSwitchToSignup={() => setCurrentPage('signup')} />}
        {currentPage === 'home' && (
          <HomePage
            posts={posts}
            currentUser={currentUser}
            onCreatePost={handleCreatePost}
            onEditPost={(post) => setEditingPost(post)}
            onDeletePost={handleDeletePost}
            editingPost={editingPost}
            onUpdatePost={handleUpdatePost}
            onCancelEdit={() => setEditingPost(null)}
          />
        )}
        {currentPage === 'profile' && <ProfilePage user={currentUser} posts={posts.filter(p => p.author === currentUser.user_id)} />}
      </div>
    </div>
  );
}

function SignupPage({ onSignup, onSwitchToSignin }) {
  const [formData, setFormData] = useState({
    user_id: '',
    password: '',
    name: '',
    age: '',
    occupation: '',
    city: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSignup(formData);
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8">
      <h2 className="text-3xl font-bold text-center text-indigo-600 mb-6">Sign Up</h2>
      <div className="space-y-4">
        <input
          type="text"
          placeholder="User ID"
          value={formData.user_id}
          onChange={(e) => setFormData({ ...formData, user_id: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="password"
          placeholder="Password"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="text"
          placeholder="Full Name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="number"
          placeholder="Age"
          value={formData.age}
          onChange={(e) => setFormData({ ...formData, age: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="text"
          placeholder="Occupation"
          value={formData.occupation}
          onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="text"
          placeholder="City"
          value={formData.city}
          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button onClick={handleSubmit} className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition font-semibold">
          Sign Up
        </button>
      </div>
      <p className="text-center mt-4 text-gray-600">
        Already have an account?{' '}
        <button onClick={onSwitchToSignin} className="text-indigo-600 hover:underline font-semibold">
          Sign In
        </button>
      </p>
    </div>
  );
}

function SigninPage({ onSignin, onSwitchToSignup }) {
  const [credentials, setCredentials] = useState({ user_id: '', password: '' });

  const handleSubmit = () => {
    onSignin(credentials);
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-8">
      <h2 className="text-3xl font-bold text-center text-indigo-600 mb-6">Sign In</h2>
      <div className="space-y-4">
        <input
          type="text"
          placeholder="User ID"
          value={credentials.user_id}
          onChange={(e) => setCredentials({ ...credentials, user_id: e.target.value })}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <input
          type="password"
          placeholder="Password"
          value={credentials.password}
          onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button onClick={handleSubmit} className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition font-semibold">
          Sign In
        </button>
      </div>
      <p className="text-center mt-4 text-gray-600">
        Don't have an account?{' '}
        <button onClick={onSwitchToSignup} className="text-indigo-600 hover:underline font-semibold">
          Sign Up
        </button>
      </p>
    </div>
  );
}

function HomePage({ posts, currentUser, onCreatePost, onEditPost, onDeletePost, editingPost, onUpdatePost, onCancelEdit }) {
  return (
    <div className="space-y-8">
      {editingPost ? (
        <EditPostForm post={editingPost} onUpdate={onUpdatePost} onCancel={onCancelEdit} />
      ) : (
        <BlogPostForm onCreatePost={onCreatePost} />
      )}
      <PostList posts={posts} currentUser={currentUser} onEdit={onEditPost} onDelete={onDeletePost} />
    </div>
  );
}

function BlogPostForm({ onCreatePost }) {
  const [formData, setFormData] = useState({ title: '', body: '' });

  const handleSubmit = () => {
    if (formData.title && formData.body) {
      onCreatePost(formData);
      setFormData({ title: '', body: '' });
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-2xl font-bold text-indigo-600 mb-4 flex items-center gap-2">
        <FileText size={24} />
        Create New Post
      </h3>
      <div className="space-y-4">
        <input
          type="text"
          placeholder="Post Title"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <textarea
          placeholder="Post Content"
          value={formData.body}
          onChange={(e) => setFormData({ ...formData, body: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 h-32"
        />
        <button onClick={handleSubmit} className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition font-semibold">
          Publish Post
        </button>
      </div>
    </div>
  );
}

function EditPostForm({ post, onUpdate, onCancel }) {
  const [formData, setFormData] = useState({ title: post.title, body: post.body });

  const handleSubmit = () => {
    if (formData.title && formData.body) {
      onUpdate(post.id, formData);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-indigo-500">
      <h3 className="text-2xl font-bold text-indigo-600 mb-4">Edit Post</h3>
      <div className="space-y-4">
        <input
          type="text"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <textarea
          value={formData.body}
          onChange={(e) => setFormData({ ...formData, body: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 h-32"
        />
        <div className="flex gap-2">
          <button onClick={handleSubmit} className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition font-semibold">
            Update Post
          </button>
          <button onClick={onCancel} className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition font-semibold">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

function PostList({ posts, currentUser, onEdit, onDelete }) {
  if (posts.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8 text-center text-gray-500">
        No posts yet. Create your first post above!
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-2xl font-bold text-indigo-600">All Posts</h3>
      {posts.map(post => (
        <div key={post.id} className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
          <div className="flex justify-between items-start mb-2">
            <h4 className="text-xl font-bold text-gray-800">{post.title}</h4>
            {post.author === currentUser.user_id && (
              <div className="flex gap-2">
                <button
                  onClick={() => onEdit(post)}
                  className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded transition"
                >
                  <Edit2 size={18} />
                </button>
                <button
                  onClick={() => onDelete(post.id)}
                  className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded transition"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            )}
          </div>
          <p className="text-gray-600 mb-3">{post.body}</p>
          <div className="text-sm text-gray-500 flex items-center gap-2">
            <User size={16} />
            <span>By {post.authorName}</span>
            <span>•</span>
            <span>{new Date(post.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function ProfilePage({ user, posts }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-3xl font-bold text-indigo-600 mb-4 flex items-center gap-2">
          <User size={32} />
          My Profile
        </h2>
        <div className="grid grid-cols-2 gap-4 text-gray-700">
          <div><span className="font-semibold">User ID:</span> {user.user_id}</div>
          <div><span className="font-semibold">Name:</span> {user.name}</div>
          {user.age && <div><span className="font-semibold">Age:</span> {user.age}</div>}
          {user.occupation && <div><span className="font-semibold">Occupation:</span> {user.occupation}</div>}
          {user.city && <div><span className="font-semibold">City:</span> {user.city}</div>}
        </div>
      </div>
      
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-2xl font-bold text-indigo-600 mb-4">My Posts ({posts.length})</h3>
        {posts.length === 0 ? (
          <p className="text-gray-500">You haven't created any posts yet.</p>
        ) : (
          <div className="space-y-4">
            {posts.map(post => (
              <div key={post.id} className="border-l-4 border-indigo-500 pl-4 py-2">
                <h4 className="font-bold text-gray-800">{post.title}</h4>
                <p className="text-gray-600 text-sm mt-1">{post.body.substring(0, 100)}...</p>
                <p className="text-xs text-gray-500 mt-2">{new Date(post.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
          )}
      </div>
    </div>
  );
}

export default App;