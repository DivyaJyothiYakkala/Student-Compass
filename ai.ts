import { GoogleGenerativeAI } from "@google/generative-ai";

// NOTE: For production, move this to an environment variable (e.g., .env)
const GEMINI_API_KEY = "AIzaSyDnzEEpmB2qDlbVymOhPYGKXNeLtxY_5mw";

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

export async function askGemini(prompt: string) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error: any) {
    console.error("Gemini Error Details:", error);
    throw error; // Throw so callers can use fallbacks
  }
}

export async function getClarification(topic: string, userContext: string) {
  const prompt = `
    Role: Senior Knowledge Architect (NotebookLM Style)
    Context: A student interested in ${userContext} is struggling with "${topic}".
    
    Task: Provide a "Deep Dive" explanation that is:
    1. Grounded: Stick to the core truths of the topic.
    2. Analogical: Use a vivid analogy related to ${userContext}.
    3. Structured: Use clear headings and bullet points.
    4. Compassionate: Keep the tone "Compass, not GPS" - calm and supportive.

    Format the output with Markdown for high readability.
  `;
  try {
    return await askGemini(prompt);
  } catch (e) {
    return `## ${topic}: A Structural Insight\n\nI'm resting my silicon brain for a moment (quota reached!), but here's a grounding thought: **${topic}** is fundamentally about the relationship between its parts. \n\nIn your world of **${userContext}**, think of it like a master blueprint—it provides the logic that allows complex things to stand tall.\n\n*Try again in a bit for a deeper dive!*`;
  }
}

export async function getSuggestedCourses(interests: string[], goal: string) {
  const prompt = `
      Task: Curate a "Learning Path" for a student.
      Interests: ${interests.join(', ')}
      Goal: ${goal}
      
      Constraint: Focus on high-quality, accessible resources like YouTube tutorials, Coursera, or Google's official certifications.
      Return ONLY a JSON array.
      Format:
      [
        {
          "title": "Clear Course Title (e.g. 'Google Data Analytics' or 'React Crash Course')",
          "provider": "Platform (MUST include YouTube or Google if relevant)",
          "difficulty": "Beginner/Intermediate",
          "reason": "NotebookLM-style reasoning: why this specifically fits their interest."
        }
      ]
    `;
  try {
    const text = await askGemini(prompt);
    const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const jsonStart = cleaned.indexOf('[');
    const jsonEnd = cleaned.lastIndexOf(']') + 1;
    const jsonPart = cleaned.substring(jsonStart, jsonEnd);
    return JSON.parse(jsonPart);
  } catch (e) {
    // High-quality mock fallback
    return [
      {
        title: `Foundations of ${interests[0] || 'Modern Engineering'}`,
        provider: "YouTube (Google Developers)",
        difficulty: "Beginner",
        reason: "This grounding series perfectly matches your goal of " + goal.toLowerCase() + "."
      },
      {
        title: "Career Essentials in " + (interests[interests.length - 1] || "Technology"),
        provider: "Google on Coursera",
        difficulty: "Beginner",
        reason: "A structural overview designed to clarify the patterns of " + (interests?.[0] || 'your core interest') + "."
      }
    ];
  }
}

export async function getPracticeQuestions(topic: string, interests?: string[]) {
  const context = interests && interests.length > 0 ? `The student loves: ${interests.join(', ')}. Use this for analogies.` : '';
  const prompt = `
      Task: Create 3 "Understanding Checks" for the topic: "${topic}".
      ${context}
      
      Constraint: You MUST return ONLY a valid JSON array. No conversational text.
      JSON Schema:
      [
        {
          "q": "A thoughtful question that tests understanding, not just memory.",
          "a": "A clear, encouraging explanation of the correct answer."
        }
      ]
    `;
  try {
    const text = await askGemini(prompt);
    const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const jsonStart = cleaned.indexOf('[');
    const jsonEnd = cleaned.lastIndexOf(']') + 1;
    const jsonPart = cleaned.substring(jsonStart, jsonEnd);
    return JSON.parse(jsonPart);
  } catch (e) {
    return [
      {
        q: `In the context of ${topic}, why is structural integrity more important than speed?`,
        a: "Just like building a house, a strong foundation in concepts ensures you don't collapse when things get complex. (Offline Mode Active)"
      },
      {
        q: `How does the logic of ${topic} clarify your work in ${interests?.[0] || 'your favorite field'}?`,
        a: "Patterns in one field often reflect patterns in another. Recognizing the symmetry is the key to deep understanding."
      }
    ];
  }
}

export async function getMindMap(topic: string) {
  const prompt = `
       Role: Visual Information Designer
       Task: Create a "Memory Map" for "${topic}".
       
       Structure:
       1. Core Concept (The Root)
       2. Fundamental Pillars (Level 1)
       3. Key Details (Level 2)
       
       Formatting: Use indented bullet points with emojis.
       Goal: Make it look like a clear structural overview that summarizes the topic perfectly.
       Example:
       📍 **Topic Name**
       ┣━━ 🧱 **Pillar 1**
       ┃   ┣━━ 🔹 Detail A
       ┃   ┗━━ 🔹 Detail B
       ┗━━ 🧱 **Pillar 2**
     `;
  try {
    return await askGemini(prompt);
  } catch (e) {
    return `📍 **${topic} (Structural Overview)**\n┣━━ 🧱 **Core Principles**\n┃   ┣━━ 🔹 Pattern Recognition\n┃   ┗━━ 🔹 Systematic Logic\n┗━━ 🧱 **Real-world Application**\n    ┣━━ 🚀 Strategic Growth\n    ┗━━ 🛠️ Purposeful Building\n\n*(Note: Displaying structural fallback due to API limits)*`;
  }
}

export async function evaluateAnswer(topic: string, question: string, userAnswer: string) {
  const prompt = `
      You are a kind tutor. The student answered a practice question.
      Topic: "${topic}"
      Question: "${question}"
      User Answer: "${userAnswer}"
      
      Please analyze the answer.
      Return raw JSON only:
      {
        "isCorrect": boolean,
        "feedback": "Gentle explanation of why it is right or wrong",
        "weakPoints": ["specific concept missed"],
        "strengths": ["specific concept understood"]
      }
    `;
  const text = await askGemini(prompt);
  const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("Failed to parse evaluation", e);
    return { isCorrect: false, feedback: "I couldn't quite grade that, but good effort!", weakPoints: [], strengths: [] };
  }
}

export async function getPersonalizedTasks(interests: string[], weakPoints: string[]) {
  // If we have weak points, focus on them. Otherwise, focus on interests.
  const context = weakPoints.length > 0 ? `struggling with: ${weakPoints.join(', ')}` : `interested in: ${interests.join(', ')}`;

  const prompt = `
      Create 3 small, actionable study tasks for a student ${context}.
      Return raw JSON array of strings only. 
      Example: ["Review key terms", "Watch a video on X", "Practice 1 problem"]
    `;
  const text = await askGemini(prompt);
  const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    return ["Review your notes", "Take a short break", "Explore a new topic"];
  }
}

export async function getStudyPlanner(topic: string) {
  const prompt = `
      Task: Create a 5-step "Next Steps" study planner for the topic: "${topic}".
      Do not use time limits. Focus on logical sequencing of concepts.
      
      Return raw JSON array of strings only.
      Example: ["Master basic syntax", "Understand functional components", "Project: Build a counter"]
    `;
  const text = await askGemini(prompt);
  const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
  try {
    const jsonStart = cleaned.indexOf('[');
    const jsonEnd = cleaned.lastIndexOf(']') + 1;
    const jsonPart = cleaned.substring(jsonStart, jsonEnd);
    return JSON.parse(jsonPart);
  } catch (e) {
    return ["Intro to " + topic, "Core Concepts", "Advanced Application"];
  }
}
