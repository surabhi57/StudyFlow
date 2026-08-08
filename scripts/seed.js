const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Subject = require('../models/Subject');
const Exam = require('../models/Exam');
const Topic = require('../models/Topic');
const Task = require('../models/Task');
const StudySession = require('../models/StudySession');
const { calculateTopicPriority } = require('../utils/priorityAlgorithm');
const { generateDailySchedule, getFormattedDate } = require('../utils/scheduleGenerator');

dotenv.config();

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/studyflow';
    await mongoose.connect(mongoUri);
    console.log('[Seed]: Connected to MongoDB');

    // Clear existing data
    await User.deleteMany();
    await Subject.deleteMany();
    await Exam.deleteMany();
    await Topic.deleteMany();
    await Task.deleteMany();
    await StudySession.deleteMany();
    console.log('[Seed]: Cleaned existing database collections');

    // 1. Create Test User
    const user = await User.create({
      name: 'Alex Rivera',
      email: 'alex@university.edu',
      password: 'password123',
      availableHoursPerDay: 4,
      streak: 5,
      lastStudyDate: getFormattedDate(),
      totalStudyMinutes: 720,
      preferredPomodoroLength: 25
    });
    console.log(`[Seed]: Created demo user: ${user.email} (Password: password123)`);

    // 2. Create Subjects
    const dsa = await Subject.create({
      user: user._id,
      name: 'Data Structures & Algorithms',
      code: 'CS201',
      color: '#6366f1',
      description: 'Binary trees, graph algorithms, dynamic programming, sorting'
    });

    const os = await Subject.create({
      user: user._id,
      name: 'Operating Systems',
      code: 'CS302',
      color: '#ec4899',
      description: 'Process synchronization, virtual memory, thread scheduling, deadlocks'
    });

    const math = await Subject.create({
      user: user._id,
      name: 'Linear Algebra',
      code: 'MATH210',
      color: '#10b981',
      description: 'Eigenvalues, vector spaces, matrix factorizations'
    });

    console.log('[Seed]: Created 3 Subjects');

    // 3. Create Exams
    const now = new Date();

    const in5Days = new Date(now);
    in5Days.setDate(in5Days.getDate() + 5);

    const in12Days = new Date(now);
    in12Days.setDate(in12Days.getDate() + 12);

    const exam1 = await Exam.create({
      user: user._id,
      subject: dsa._id,
      title: 'Midterm Exam - Graph Algorithms & DP',
      examDate: in5Days,
      weight: 5,
      targetScore: 92
    });

    const exam2 = await Exam.create({
      user: user._id,
      subject: os._id,
      title: 'OS Process Management Test',
      examDate: in12Days,
      weight: 4,
      targetScore: 88
    });

    console.log('[Seed]: Created 2 Exams');

    // 4. Create Topics
    const topic1 = new Topic({
      user: user._id,
      subject: dsa._id,
      title: 'Dijkstra & Shortest Path Algorithms',
      difficulty: 4,
      estimatedMinutes: 120,
      completedMinutes: 45,
      status: 'In Progress',
      subtopics: [
        { title: 'Adjacency list vs Matrix representations', completed: true },
        { title: 'Min-Heap Priority Queue implementation', completed: true },
        { title: 'Bellman-Ford & Negative Cycles', completed: false }
      ]
    });
    topic1.priorityScore = await calculateTopicPriority(topic1, user._id);
    await topic1.save();

    const topic2 = new Topic({
      user: user._id,
      subject: dsa._id,
      title: 'Dynamic Programming Memoization',
      difficulty: 5,
      estimatedMinutes: 180,
      completedMinutes: 30,
      status: 'In Progress',
      subtopics: [
        { title: '0/1 Knapsack Problem', completed: false },
        { title: 'Longest Common Subsequence (LCS)', completed: false }
      ]
    });
    topic2.priorityScore = await calculateTopicPriority(topic2, user._id);
    await topic2.save();

    const topic3 = new Topic({
      user: user._id,
      subject: os._id,
      title: 'Semaphores & Mutex Locks',
      difficulty: 3,
      estimatedMinutes: 90,
      completedMinutes: 0,
      status: 'Not Started',
      subtopics: [
        { title: 'Producer-Consumer problem solution', completed: false },
        { title: 'Dining Philosophers problem', completed: false }
      ]
    });
    topic3.priorityScore = await calculateTopicPriority(topic3, user._id);
    await topic3.save();

    const topic4 = new Topic({
      user: user._id,
      subject: math._id,
      title: 'Eigenvalues & Diagonalization',
      difficulty: 3,
      estimatedMinutes: 60,
      completedMinutes: 60,
      status: 'Mastered',
      subtopics: [
        { title: 'Characteristic polynomial', completed: true },
        { title: 'Diagonal matrices', completed: true }
      ]
    });
    topic4.priorityScore = await calculateTopicPriority(topic4, user._id);
    await topic4.save();

    console.log('[Seed]: Created 4 Topics with priority scores computed');

    // Link topics to exam
    exam1.topics = [topic1._id, topic2._id];
    await exam1.save();

    exam2.topics = [topic3._id];
    await exam2.save();

    // 5. Generate Daily Schedule for Today
    const todayStr = getFormattedDate();
    const todaySchedule = await generateDailySchedule(user._id, todayStr);
    console.log(`[Seed]: Generated adaptive daily schedule for today (${todaySchedule.length} tasks allocated)`);

    // 6. Create Historical Study Sessions (for analytics charts)
    for (let i = 6; i >= 1; i--) {
      const pastDateObj = new Date();
      pastDateObj.setDate(pastDateObj.getDate() - i);
      const pastDateStr = getFormattedDate(pastDateObj);

      await StudySession.create({
        user: user._id,
        topic: i % 2 === 0 ? topic1._id : topic3._id,
        subject: i % 2 === 0 ? dsa._id : os._id,
        durationMinutes: 50 + i * 10,
        sessionType: 'pomodoro',
        completedAt: pastDateObj,
        dateString: pastDateStr,
        notes: `Completed Pomodoro session focus block ${i}`
      });
    }

    console.log('[Seed]: Created 6 historical Pomodoro study sessions');
    console.log('----------------------------------------------------');
    console.log(' ✅ DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log(' Log in with:');
    console.log('   Email:    alex@university.edu');
    console.log('   Password: password123');
    console.log('----------------------------------------------------');

    process.exit(0);
  } catch (error) {
    console.error('[Seed Error]:', error);
    process.exit(1);
  }
};

seedDatabase();
