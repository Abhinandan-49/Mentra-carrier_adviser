const { GoogleGenAI } = require('@google/generative-ai');

// Handle AI-powered guidance requests
exports.askChatbot = async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message) {
      return res.status(400).json({ message: 'Message is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    // Fallback Mock Response if no API Key is provided
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not set. Using fallback mock chatbot response.");
      
      let fallbackText = "";
      const queryLower = message.toLowerCase();
      
      if (queryLower.includes("data") || queryLower.includes("computer") || queryLower.includes("programming")) {
        fallbackText = "A career in Data Science or Software Engineering is highly rewarding! You can start by taking the SWAYAM/NPTEL Python or SQL courses. Jammu University and NIT Srinagar offer top-tier Computer Science programs.";
      } else if (queryLower.includes("college") || queryLower.includes("university")) {
        fallbackText = "MentEra provides a comprehensive directory of government colleges. You can check the 'Colleges' tab to view details about the University of Jammu, NIT Srinagar, Amar Singh College, and others, including contacts and courses.";
      } else if (queryLower.includes("neet") || queryLower.includes("medical") || queryLower.includes("doctor")) {
        fallbackText = "To prepare for NEET from rural areas, make use of free online portals like DIKSHA, SWAYAM, and government-led e-learning resources. Focus on NCERT textbooks as the core foundation.";
      } else {
        fallbackText = `[Mock AI Advisor]: I received your message: "${message}". Set up your GEMINI_API_KEY in the backend .env file to enable live Gemini AI guidance. Meanwhile, feel free to explore our Career Advising, College Directory, and Peer Forum!`;
      }
      
      // Delay slightly to simulate AI thinking
      await new Promise(resolve => setTimeout(resolve, 800));
      return res.json({ response: fallbackText });
    }

    // Initialize the Gemini API client
    // Note: in @google/generative-ai, GoogleGenAI is the standard initialization class or GoogleGenAI(apiKey)
    // Actually, the standard import is:
    // const { GoogleGenAI } = require('@google/generative-ai');
    // or
    // const { GoogleGenerativeAI } = require('@google/generative-ai');
    // Let's import GoogleGenerativeAI to be safe since it is the most standard, and check if it throws.
    
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Using gemini-1.5-flash for fast responses
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Context/system prompt to guide Gemini to act as MentEra Advisor
    const systemPrompt = "You are MentEra, a helpful, encouraging AI-powered Career and Education Advisor for high school and college students in India. Guide students on career paths, courses, entrance exams, and free resources. Keep your answers concise, informative, and friendly.";
    
    const prompt = `${systemPrompt}\n\nUser Question: ${message}`;
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const responseText = response.text();

    res.json({ response: responseText });
  } catch (error) {
    res.status(500).json({ message: 'Error communicating with AI Advisor', error: error.message });
  }
};
