const User = require('../models/User');

// Evaluate quiz answers and return career mapping
exports.submitQuiz = async (req, res) => {
  try {
    const { answers, userId } = req.body;

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ message: 'Quiz answers are required as an array' });
    }

    // Answers scoring logic based on typical question categories:
    // Categories: Tech, Construction/Engineering, Medical/Science, Commerce/Finance
    let scores = {
      tech: 0,
      engineering: 0,
      medical: 0,
      commerce: 0
    };

    answers.forEach(ans => {
      if (ans.category === 'tech') scores.tech += ans.value || 1;
      else if (ans.category === 'engineering') scores.engineering += ans.value || 1;
      else if (ans.category === 'medical') scores.medical += ans.value || 1;
      else if (ans.category === 'commerce') scores.commerce += ans.value || 1;
    });

    // Find top categories
    const sortedCategories = Object.keys(scores).sort((a, b) => scores[b] - scores[a]);
    const primaryCategory = sortedCategories[0];

    let careerResult = {
      careerPath: "",
      topCareers: [],
      recommendedCourses: [],
      interests: []
    };

    switch (primaryCategory) {
      case 'tech':
        careerResult.careerPath = "Data Scientist / Software Engineer";
        careerResult.topCareers = ["Data Scientist", "Web Developer", "Cloud Engineer"];
        careerResult.recommendedCourses = ["B.Tech (Computer Science)", "B.Sc. (Information Technology)", "Python & SQL Fundamentals (DIKSHA / SWAYAM)"];
        careerResult.interests = ["Coding", "Data Analysis", "Cloud Computing"];
        break;
      case 'engineering':
        careerResult.careerPath = "Civil / Mechanical Engineer";
        careerResult.topCareers = ["Civil Engineer", "Project Manager", "Structural Designer"];
        careerResult.recommendedCourses = ["B.Tech (Civil Engineering)", "B.Tech (Mechanical Engineering)", "Project Management basics (NPTEL)"];
        careerResult.interests = ["Designing structures", "Mechanics", "Planning"];
        break;
      case 'medical':
        careerResult.careerPath = "Medical Professional / Doctor";
        careerResult.topCareers = ["General Physician", "Surgeon", "Medical Researcher"];
        careerResult.recommendedCourses = ["MBBS", "B.Sc. (Biotechnology)", "Organic Chemistry guides"];
        careerResult.interests = ["Healthcare", "Biology", "Human Anatomy"];
        break;
      case 'commerce':
        careerResult.careerPath = "Financial Analyst / Business Analyst";
        careerResult.topCareers = ["Financial Analyst", "Business Intelligence Analyst", "Accountant"];
        careerResult.recommendedCourses = ["B.Com (Finance)", "BBA (Business Analytics)", "Business Excel & Accounts (Swayam)"];
        careerResult.interests = ["Finance", "Data Visualization", "Management"];
        break;
      default:
        careerResult.careerPath = "Data Scientist";
        careerResult.topCareers = ["Data Scientist", "Software Developer"];
        careerResult.recommendedCourses = ["B.Tech (CS)", "Python & SQL Fundamentals"];
        careerResult.interests = ["Coding", "Problem Solving"];
    }

    // Save user progress if logged in
    if (userId) {
      const user = await User.findById(userId);
      if (user) {
        user.interests = careerResult.interests;
        user.careerPath = careerResult.careerPath;
        user.quizResult = {
          topCareers: careerResult.topCareers,
          recommendedCourses: careerResult.recommendedCourses,
          completedAt: new Date()
        };
        // Boost profile progress if quiz is completed
        if (user.progress < 50) {
          user.progress = 50;
        }
        await user.save();
      }
    }

    res.json({
      message: 'Quiz evaluated successfully',
      recommendations: careerResult
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error evaluating quiz', error: error.message });
  }
};
