import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_KEY || ""
});

export interface GeneratedQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  shortcuts?: string;
  idealTime: number;
}

export async function generateQuestion(
  category: string,
  topic: string,
  difficulty: string,
  userPerformance?: { accuracy: number; averageTime: number }
): Promise<GeneratedQuestion> {
  const prompt = `Generate a ${difficulty} difficulty ${category} aptitude question on the topic of ${topic}.
  
  ${userPerformance ? `User's current performance: ${userPerformance.accuracy}% accuracy, average time: ${userPerformance.averageTime} seconds` : ''}
  
  Requirements:
  - Create a unique, fresh question that tests understanding of ${topic}
  - Provide 4 multiple choice options (A, B, C, D)
  - Include detailed step-by-step explanation
  - Add shortcuts or pro tips for faster solving
  - Estimate ideal solving time in seconds
  - Adjust complexity based on ${difficulty} level
  
  Respond in JSON format with:
  {
    "question": "the question text",
    "options": ["A) option1", "B) option2", "C) option3", "D) option4"],
    "correctAnswer": "A",
    "explanation": "step-by-step solution",
    "shortcuts": "pro tips and shortcuts",
    "idealTime": 90
  }`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an expert aptitude test creator. Generate high-quality, unique questions with detailed explanations."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      question: result.question,
      options: result.options,
      correctAnswer: result.correctAnswer,
      explanation: result.explanation,
      shortcuts: result.shortcuts,
      idealTime: result.idealTime || 90
    };
  } catch (error) {
    throw new Error(`Failed to generate question: ${error}`);
  }
}

export async function generateHint(question: string, userAnswer?: string): Promise<string> {
  const prompt = `Provide a helpful hint for this aptitude question without giving away the answer:

Question: ${question}
${userAnswer ? `User's current answer: ${userAnswer}` : ''}

Give a hint that guides the user toward the right approach or highlights key concepts to consider.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system", 
          content: "You are a helpful tutor. Provide hints that guide learning without giving direct answers."
        },
        {
          role: "user",
          content: prompt
        }
      ]
    });

    return response.choices[0].message.content || "Consider the key relationships and formulas for this topic.";
  } catch (error) {
    throw new Error(`Failed to generate hint: ${error}`);
  }
}

export async function explainSolution(
  question: string,
  correctAnswer: string,
  userAnswer: string,
  timeSpent: number,
  idealTime: number
): Promise<{
  explanation: string;
  personalizedFeedback: string;
  studyRecommendations: string[];
}> {
  const prompt = `Analyze this aptitude question attempt and provide detailed feedback:

Question: ${question}
Correct Answer: ${correctAnswer}
User's Answer: ${userAnswer}
Time Spent: ${timeSpent} seconds
Ideal Time: ${idealTime} seconds

Provide:
1. Step-by-step explanation of the solution
2. Personalized feedback on the user's performance
3. Specific study recommendations

Respond in JSON format:
{
  "explanation": "detailed step-by-step solution",
  "personalizedFeedback": "feedback on time and accuracy",
  "studyRecommendations": ["recommendation1", "recommendation2", "recommendation3"]
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an expert tutor providing personalized feedback on aptitude test performance."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      explanation: result.explanation || "Solution explanation not available.",
      personalizedFeedback: result.personalizedFeedback || "Keep practicing!",
      studyRecommendations: result.studyRecommendations || []
    };
  } catch (error) {
    throw new Error(`Failed to generate explanation: ${error}`);
  }
}
