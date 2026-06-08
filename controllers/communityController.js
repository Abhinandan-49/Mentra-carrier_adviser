const Post = require('../models/Post');

// Sample in-memory discussions list for fallback mode
const mockPosts = [
  {
    _id: "mock-post-1",
    title: "What are the career prospects after a B.Tech in Civil Engineering?",
    content: "I'm in my final year and looking for advice on job opportunities. Is it better to go for a government job or work in the private sector?",
    authorName: "Ankit Sharma",
    authorId: null,
    comments: [
      {
        content: "Both sectors have pros. Government jobs (like IES, state PWDs) offer stability, while private sector offers faster growth.",
        authorName: "Sumit Kumar",
        createdAt: new Date(Date.now() - 3600000)
      }
    ],
    createdAt: new Date(Date.now() - 7200000)
  },
  {
    _id: "mock-post-2",
    title: "Tips for preparing for the NEET exam from a rural area.",
    content: "I'm from a small village and don't have access to coaching centers. What are the best online resources and strategies I can use to prepare for NEET?",
    authorName: "Priya Singh",
    authorId: null,
    comments: [
      {
        content: "Focus 100% on NCERT books first. For online help, check free YouTube channels like Physics Wallah, Unacademy NEET, and government websites.",
        authorName: "Dr. Alok",
        createdAt: new Date(Date.now() - 12 * 3600000)
      }
    ],
    createdAt: new Date(Date.now() - 24 * 3600000)
  },
  {
    _id: "mock-post-3",
    title: "Can someone explain the benefits of the Academic Bank of Credits?",
    content: "I read about ABC in a government notice but am not sure how it helps students. Can a verified college student or professor explain its features in simple terms?",
    authorName: "Rahul Gupta",
    authorId: null,
    comments: [],
    createdAt: new Date(Date.now() - 3 * 24 * 3600000)
  }
];

// Get all posts in the community
exports.getPosts = async (req, res) => {
  try {
    if (process.env.USE_MOCK_DB === 'true') {
      // Return mock posts sorted by newest
      const sortedMocks = [...mockPosts].sort((a, b) => b.createdAt - a.createdAt);
      return res.json(sortedMocks);
    }

    const posts = await Post.find().sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching posts', error: error.message });
  }
};

// Create a new post / question
exports.createPost = async (req, res) => {
  try {
    const { title, content, authorName, authorId } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    if (process.env.USE_MOCK_DB === 'true') {
      const newMockPost = {
        _id: `mock-post-${Date.now()}`,
        title,
        content,
        authorName: authorName || 'Anonymous',
        authorId: authorId || null,
        comments: [],
        createdAt: new Date()
      };
      mockPosts.push(newMockPost);
      return res.status(201).json(newMockPost);
    }

    const newPost = new Post({
      title,
      content,
      authorName: authorName || 'Anonymous',
      authorId: authorId || null
    });

    const savedPost = await newPost.save();
    res.status(201).json(savedPost);
  } catch (error) {
    res.status(500).json({ message: 'Server error creating post', error: error.message });
  }
};

// Add a comment to an existing post
exports.addComment = async (req, res) => {
  try {
    const { postId } = req.params;
    const { content, authorName, authorId } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Comment content is required' });
    }

    if (process.env.USE_MOCK_DB === 'true') {
      const post = mockPosts.find(p => p._id === postId);
      if (!post) {
        return res.status(404).json({ message: 'Post not found' });
      }

      const newMockComment = {
        content,
        authorName: authorName || 'Anonymous',
        authorId: authorId || null,
        createdAt: new Date()
      };

      post.comments.push(newMockComment);
      return res.status(201).json(post);
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    post.comments.push({
      content,
      authorName: authorName || 'Anonymous',
      authorId: authorId || null
    });

    await post.save();
    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: 'Server error adding comment', error: error.message });
  }
};
