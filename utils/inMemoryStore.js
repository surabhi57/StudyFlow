/**
 * StudyFlow In-Memory Fallback Data Store
 * Provides seamless functionality when a local MongoDB server is not running.
 */

const bcrypt = require('bcryptjs');

const inMemoryStore = {
  users: [],
  subjects: [],
  exams: [],
  topics: [],
  tasks: [],
  sessions: []
};

// Initialize with demo user & realistic study data
const initInMemoryStore = async () => {
  if (inMemoryStore.users.length > 0) return;

  const hashedPassword = await bcrypt.hash('password123', 10);

  const demoUser = {
    _id: 'user_alex_123',
    name: 'Alex Rivera',
    email: 'alex@university.edu',
    password: hashedPassword,
    availableHoursPerDay: 4,
    streak: 5,
    lastStudyDate: new Date().toISOString().split('T')[0],
    totalStudyMinutes: 720,
    preferredPomodoroLength: 25,
    createdAt: new Date()
  };

  inMemoryStore.users.push(demoUser);

  const dsa = {
    _id: 'subj_dsa_1',
    user: demoUser._id,
    name: 'Data Structures & Algorithms',
    code: 'CS201',
    color: '#6366f1',
    description: 'Binary trees, graph algorithms, dynamic programming',
    createdAt: new Date()
  };

  const os = {
    _id: 'subj_os_2',
    user: demoUser._id,
    name: 'Operating Systems',
    code: 'CS302',
    color: '#ec4899',
    description: 'Process sync, virtual memory, scheduling',
    createdAt: new Date()
  };

  inMemoryStore.subjects.push(dsa, os);

  const in5Days = new Date();
  in5Days.setDate(in5Days.getDate() + 5);

  const exam1 = {
    _id: 'exam_1',
    user: demoUser._id,
    subject: dsa._id,
    title: 'Midterm Exam - Graph Algorithms & DP',
    examDate: in5Days,
    weight: 5,
    isCompleted: false,
    daysRemaining: 5,
    isUrgent: true
  };

  inMemoryStore.exams.push(exam1);

  const topic1 = {
    _id: 'topic_1',
    user: demoUser._id,
    subject: dsa._id,
    title: 'Dijkstra & Shortest Path Algorithms',
    difficulty: 4,
    estimatedMinutes: 120,
    completedMinutes: 45,
    status: 'In Progress',
    priorityScore: 235,
    overdueCount: 0,
    subtopics: [
      { _id: 'st_1', title: 'Adjacency list representation', completed: true },
      { _id: 'st_2', title: 'Min-Heap Priority Queue', completed: true },
      { _id: 'st_3', title: 'Bellman-Ford algorithm', completed: false }
    ]
  };

  const topic2 = {
    _id: 'topic_2',
    user: demoUser._id,
    subject: os._id,
    title: 'Semaphores & Mutex Locks',
    difficulty: 3,
    estimatedMinutes: 90,
    completedMinutes: 0,
    status: 'Not Started',
    priorityScore: 180,
    overdueCount: 0,
    subtopics: [
      { _id: 'st_4', title: 'Producer-Consumer problem', completed: false }
    ]
  };

  inMemoryStore.topics.push(topic1, topic2);

  const todayStr = new Date().toISOString().split('T')[0];

  inMemoryStore.tasks.push(
    {
      _id: 'task_1',
      user: demoUser._id,
      topic: topic1,
      subject: dsa,
      date: todayStr,
      allocatedMinutes: 50,
      completedMinutes: 0,
      status: 'pending',
      priorityAtScheduleTime: 235,
      isRescheduled: false
    },
    {
      _id: 'task_2',
      user: demoUser._id,
      topic: topic2,
      subject: os,
      date: todayStr,
      allocatedMinutes: 45,
      completedMinutes: 0,
      status: 'pending',
      priorityAtScheduleTime: 180,
      isRescheduled: false
    }
  );
};

initInMemoryStore();

module.exports = {
  inMemoryStore,
  initInMemoryStore
};
