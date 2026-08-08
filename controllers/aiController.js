const Exam = require('../models/Exam');
const Topic = require('../models/Topic');
const Subject = require('../models/Subject');
const User = require('../models/User');

// @desc    Generate personalized AI study recommendations and strategy
// @route   POST /api/ai/recommendations
// @access  Private
const getAIRecommendations = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Fetch user context
    const user = await User.findById(userId);
    const subjects = await Subject.find({ user: userId });

    const now = new Date();
    const upcomingExams = await Exam.find({
      user: userId,
      isCompleted: false,
      examDate: { $gte: now }
    })
      .populate('subject', 'name code')
      .sort({ examDate: 1 });

    const highPriorityTopics = await Topic.find({
      user: userId,
      status: { $ne: 'Mastered' }
    })
      .populate('subject', 'name code')
      .sort({ priorityScore: -1 })
      .limit(5);

    const userPromptContext = {
      userName: user.name,
      availableHours: user.availableHoursPerDay,
      streak: user.streak,
      totalStudyMinutes: user.totalStudyMinutes,
      upcomingExams: upcomingExams.map((e) => ({
        title: e.title,
        subject: e.subject ? e.subject.name : 'General',
        daysLeft: Math.max(0, Math.ceil((new Date(e.examDate) - now) / (1000 * 60 * 60 * 24))),
        weight: e.weight
      })),
      topTopicsToFocus: highPriorityTopics.map((t) => ({
        title: t.title,
        subject: t.subject ? t.subject.name : 'General',
        difficulty: t.difficulty,
        priorityScore: t.priorityScore,
        estimatedMinutesLeft: Math.max(0, t.estimatedMinutes - t.completedMinutes)
      }))
    };

    // If Gemini API Key is configured in environment
    if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_optional_gemini_api_key_here') {
      try {
        const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

        const prompt = `You are StudyFlow AI, an expert academic advisor and cognitive learning specialist.
Analyze the following student profile and generate a concise, highly actionable personalized study plan:

Student Info:
- Name: ${userPromptContext.userName}
- Daily Study Budget: ${userPromptContext.availableHours} hours
- Study Streak: ${userPromptContext.streak} days
- Total Hours Studied: ${(userPromptContext.totalStudyMinutes / 60).toFixed(1)} hrs

Upcoming Exams:
${JSON.stringify(userPromptContext.upcomingExams, null, 2)}

Highest Priority Topics:
${JSON.stringify(userPromptContext.topTopicsToFocus, null, 2)}

Provide structured JSON with:
1. "summary": Brief strategy summary (2 sentences).
2. "actionPlan": List of 3-4 specific study milestones for this week.
3. "pomodoroAdvice": Best session duration and break strategy based on difficulty.
4. "examStrategy": Key revision focus for the nearest exam.`;

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }]
            })
          }
        );

        const data = await response.json();
        if (data.candidates && data.candidates[0]?.content?.parts[0]?.text) {
          const aiResponseText = data.candidates[0].content.parts[0].text;
          return res.json({
            success: true,
            source: 'gemini-api',
            adviceText: aiResponseText,
            context: userPromptContext
          });
        }
      } catch (geminiError) {
        console.error('[Gemini API Call Failed, using algorithmic fallback]:', geminiError.message);
      }
    }

    // Algorithmic Fallback AI Generator (Robust & Deterministic)
    const nearestExam = userPromptContext.upcomingExams[0];
    const topTopic = userPromptContext.topTopicsToFocus[0];

    const algorithmicAdvice = {
      summary: `Hi ${user.name}! Based on your adaptive priority queue and current ${user.streak}-day streak, your immediate focus should be preparing for ${
        nearestExam ? `${nearestExam.title} (${nearestExam.daysLeft} days left)` : 'your highest priority topics'
      }.`,
      actionPlan: [
        topTopic
          ? `Dedicate your first ${Math.min(90, topTopic.estimatedMinutesLeft || 60)}-minute block today to "${topTopic.title}" in ${topTopic.subject}.`
          : 'Create topics and set estimated study times to populate your adaptive schedule.',
        nearestExam
          ? `Review previous notes and active recall flashcards for ${nearestExam.title}.`
          : 'Schedule upcoming exam dates to activate proximity priority boosting.',
        `Maintain your ${user.availableHoursPerDay}-hour daily budget using structured Pomodoro blocks with 5-minute short breaks.`,
        'Complete today’s planned tasks before 10 PM to prevent overdue penalty roll-overs.'
      ],
      pomodoroAdvice: topTopic && topTopic.difficulty >= 4
        ? 'High-difficulty topic detected. Use 45-minute intense focus blocks followed by 10-minute breaks to optimize memory retention.'
        : 'Use 25-minute Pomodoro blocks with 5-minute breaks to maximize steady momentum.',
      examStrategy: nearestExam
        ? `Focus 60% of your available study budget on ${nearestExam.subject} over the next ${nearestExam.daysLeft} days.`
        : 'Add exams to enable exam-proximity schedule automation.'
    };

    res.json({
      success: true,
      source: 'studyflow-adaptive-engine',
      recommendations: algorithmicAdvice,
      context: userPromptContext
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAIRecommendations
};
