import { 
  type User, 
  type InsertUser, 
  type Question, 
  type InsertQuestion,
  type UserProgress,
  type InsertUserProgress,
  type UserSession,
  type InsertUserSession,
  type MockTest,
  type InsertMockTest
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserScore(userId: string, score: number): Promise<void>;
  updateUserStreak(userId: string, streak: number): Promise<void>;

  // Question management
  getQuestion(id: string): Promise<Question | undefined>;
  getQuestionsByCategory(category: string, difficulty?: string): Promise<Question[]>;
  createQuestion(question: InsertQuestion): Promise<Question>;
  getRandomQuestion(category: string, topic?: string, difficulty?: string): Promise<Question | undefined>;

  // User progress tracking
  getUserProgress(userId: string): Promise<UserProgress[]>;
  getUserProgressByTopic(userId: string, category: string, topic: string): Promise<UserProgress | undefined>;
  updateUserProgress(progress: InsertUserProgress): Promise<UserProgress>;

  // Session tracking
  createUserSession(session: InsertUserSession): Promise<UserSession>;
  getUserSessions(userId: string, limit?: number): Promise<UserSession[]>;

  // Mock tests
  createMockTest(mockTest: InsertMockTest): Promise<MockTest>;
  getUserMockTests(userId: string): Promise<MockTest[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private questions: Map<string, Question>;
  private userProgress: Map<string, UserProgress>;
  private userSessions: Map<string, UserSession>;
  private mockTests: Map<string, MockTest>;

  constructor() {
    this.users = new Map();
    this.questions = new Map();
    this.userProgress = new Map();
    this.userSessions = new Map();
    this.mockTests = new Map();
    this.initializeQuestionBank();
  }

  private initializeQuestionBank() {
    // Initialize with some base questions
    const baseQuestions: InsertQuestion[] = [
      {
        category: "quantitative",
        topic: "percentages",
        difficulty: "medium",
        question: "A shopkeeper sells an article at 20% profit. If he had bought it at 20% less and sold it for ₹12 less, he would have made a profit of 25%. Find the cost price of the article.",
        options: ["A) ₹240", "B) ₹300", "C) ₹360", "D) ₹400"],
        correctAnswer: "A",
        explanation: "Let cost price = C. Original SP = 1.2C. New CP = 0.8C, New SP = 1.2C - 12. Profit equation: (1.2C - 12) - 0.8C = 0.25 × 0.8C. Solving: 0.4C - 12 = 0.2C → 0.2C = 12 → C = ₹240",
        shortcuts: "For profit problems with percentage changes, set up equations for both scenarios and solve simultaneously.",
        idealTime: 90,
        isAiGenerated: false
      },
      {
        category: "reasoning",
        topic: "logical",
        difficulty: "easy",
        question: "If CODING is written as DPEJOH, how will FLOWER be written?",
        options: ["A) GMPXFS", "B) GMPWFS", "C) GMPXFR", "D) HMPXFS"],
        correctAnswer: "A",
        explanation: "Each letter is shifted by +1 in the alphabet. C→D, O→P, D→E, I→J, N→O, G→H. Similarly, F→G, L→M, O→P, W→X, E→F, R→S = GMPXFS",
        shortcuts: "Look for consistent patterns in letter substitution - often simple shifts or reversals.",
        idealTime: 45,
        isAiGenerated: false
      }
    ];

    baseQuestions.forEach(q => {
      const question: Question = { ...q, id: randomUUID(), shortcuts: q.shortcuts ?? null, isAiGenerated: q.isAiGenerated ?? false };
      this.questions.set(question.id, question);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id, totalScore: 0, streak: 0, createdAt: new Date() };
    this.users.set(id, user);
    return user;
  }

  async updateUserScore(userId: string, score: number): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.totalScore = (user.totalScore || 0) + score;
      this.users.set(userId, user);
    }
  }

  async updateUserStreak(userId: string, streak: number): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.streak = streak;
      this.users.set(userId, user);
    }
  }

  async getQuestion(id: string): Promise<Question | undefined> {
    return this.questions.get(id);
  }

  async getQuestionsByCategory(category: string, difficulty?: string): Promise<Question[]> {
    return Array.from(this.questions.values()).filter(q => 
      q.category === category && (!difficulty || q.difficulty === difficulty)
    );
  }

  async createQuestion(insertQuestion: InsertQuestion): Promise<Question> {
    const id = randomUUID();
    const question: Question = { ...insertQuestion, id, shortcuts: insertQuestion.shortcuts ?? null, isAiGenerated: insertQuestion.isAiGenerated ?? false };
    this.questions.set(id, question);
    return question;
  }

  async getRandomQuestion(category: string, topic?: string, difficulty?: string): Promise<Question | undefined> {
    const filtered = Array.from(this.questions.values()).filter(q => 
      q.category === category && 
      (!topic || q.topic === topic) && 
      (!difficulty || q.difficulty === difficulty)
    );
    
    if (filtered.length === 0) return undefined;
    return filtered[Math.floor(Math.random() * filtered.length)];
  }

  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return Array.from(this.userProgress.values()).filter(p => p.userId === userId);
  }

  async getUserProgressByTopic(userId: string, category: string, topic: string): Promise<UserProgress | undefined> {
    return Array.from(this.userProgress.values()).find(p => 
      p.userId === userId && p.category === category && p.topic === topic
    );
  }

  async updateUserProgress(insertProgress: InsertUserProgress): Promise<UserProgress> {
    const existing = await this.getUserProgressByTopic(
      insertProgress.userId, 
      insertProgress.category, 
      insertProgress.topic
    );

    if (existing) {
      const updated: UserProgress = {
        ...existing,
        ...insertProgress,
        accuracy: insertProgress.accuracy ?? existing.accuracy,
        averageTime: insertProgress.averageTime ?? existing.averageTime,
        questionsAttempted: insertProgress.questionsAttempted ?? existing.questionsAttempted,
        questionsCorrect: insertProgress.questionsCorrect ?? existing.questionsCorrect,
        currentDifficulty: insertProgress.currentDifficulty ?? existing.currentDifficulty,
        lastUpdated: new Date()
      };
      this.userProgress.set(existing.id, updated);
      return updated;
    } else {
      const id = randomUUID();
      const newProgress: UserProgress = {
        ...insertProgress,
        id,
        accuracy: insertProgress.accuracy ?? null,
        averageTime: insertProgress.averageTime ?? null,
        questionsAttempted: insertProgress.questionsAttempted ?? null,
        questionsCorrect: insertProgress.questionsCorrect ?? null,
        currentDifficulty: insertProgress.currentDifficulty ?? null,
        lastUpdated: new Date()
      };
      this.userProgress.set(id, newProgress);
      return newProgress;
    }
  }

  async createUserSession(insertSession: InsertUserSession): Promise<UserSession> {
    const id = randomUUID();
    const session: UserSession = { ...insertSession, id, userAnswer: insertSession.userAnswer ?? null, isCorrect: insertSession.isCorrect ?? null, timeSpent: insertSession.timeSpent ?? null, hintsUsed: insertSession.hintsUsed ?? null, timestamp: new Date() };
    this.userSessions.set(id, session);
    return session;
  }

  async getUserSessions(userId: string, limit = 10): Promise<UserSession[]> {
    return Array.from(this.userSessions.values())
      .filter(s => s.userId === userId)
      .sort((a, b) => (b.timestamp?.getTime() || 0) - (a.timestamp?.getTime() || 0))
      .slice(0, limit);
  }

  async createMockTest(insertMockTest: InsertMockTest): Promise<MockTest> {
    const id = randomUUID();
    const mockTest: MockTest = { ...insertMockTest, id, completedAt: new Date() };
    this.mockTests.set(id, mockTest);
    return mockTest;
  }

  async getUserMockTests(userId: string): Promise<MockTest[]> {
    return Array.from(this.mockTests.values())
      .filter(m => m.userId === userId)
      .sort((a, b) => (b.completedAt?.getTime() || 0) - (a.completedAt?.getTime() || 0));
  }
}

export const storage = new MemStorage();
