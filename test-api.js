const http = require('http');

// This script verifies that the server runs and endpoints return valid JSON responses
const runTests = async () => {
  console.log('Starting API Endpoint Tests...');
  const port = process.env.PORT || 5000;
  const baseUrl = `http://127.0.0.1:${port}`;

  const get = (path) => {
    return new Promise((resolve, reject) => {
      http.get(`${baseUrl}${path}`, (res) => {
        let data = '';
        res.on('data', (chunk) => data += chunk);
        res.on('end', () => {
          try {
            resolve({ statusCode: res.statusCode, body: JSON.parse(data) });
          } catch (e) {
            resolve({ statusCode: res.statusCode, body: data });
          }
        });
      }).on('error', reject);
    });
  };

  const post = (path, payload) => {
    return new Promise((resolve, reject) => {
      const dataStr = JSON.stringify(payload);
      const req = http.request(`${baseUrl}${path}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': dataStr.length
        }
      }, (res) => {
        let data = '';
        res.on('data', (chunk) => data += chunk);
        res.on('end', () => {
          try {
            resolve({ statusCode: res.statusCode, body: JSON.parse(data) });
          } catch (e) {
            resolve({ statusCode: res.statusCode, body: data });
          }
        });
      });
      req.on('error', reject);
      req.write(dataStr);
      req.end();
    });
  };

  try {
    // 1. Verify College Directory API
    console.log('Testing GET /api/colleges...');
    const resColleges = await get('/api/colleges');
    if (resColleges.statusCode === 200 && Array.isArray(resColleges.body)) {
      console.log(`✅ Colleges API returned ${resColleges.body.length} colleges successfully!`);
    } else {
      throw new Error(`Colleges API failed: Code ${resColleges.statusCode}`);
    }

    // 2. Verify Community Forum Feed API
    console.log('Testing GET /api/community...');
    const resFeed = await get('/api/community');
    if (resFeed.statusCode === 200 && Array.isArray(resFeed.body)) {
      console.log(`✅ Community Feed API returned ${resFeed.body.length} posts successfully!`);
    } else {
      throw new Error(`Community Feed API failed: Code ${resFeed.statusCode}`);
    }

    // 3. Verify Community Forum Post Creation API
    console.log('Testing POST /api/community...');
    const samplePost = {
      title: "Test Post from Automated Script",
      content: "Does this node/express backend database work correctly?",
      authorName: "Test runner"
    };
    const resNewPost = await post('/api/community', samplePost);
    if (resNewPost.statusCode === 201 && resNewPost.body._id) {
      console.log('✅ Post creation API succeeded!');
    } else {
      throw new Error(`Post creation API failed: Code ${resNewPost.statusCode}`);
    }

    // 4. Verify Chatbot API
    console.log('Testing POST /api/chatbot...');
    const resChat = await post('/api/chatbot', { message: "Tell me about Computer Science." });
    if (resChat.statusCode === 200 && resChat.body.response) {
      console.log('✅ Chatbot API returned response successfully!');
      console.log(`🤖 Chatbot output: ${resChat.body.response.substring(0, 100)}...`);
    } else {
      throw new Error(`Chatbot API failed: Code ${resChat.statusCode}`);
    }

    console.log('🎉 All backend API tests completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
};

// Delay test slightly to ensure database and server are fully connected
setTimeout(runTests, 3000);
