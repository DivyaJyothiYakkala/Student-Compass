export type Stage = 'early' | 'mid' | 'final';
export type TimeAvailable = 'low' | 'medium' | 'high';
export type PressureLevel = 'low' | 'medium' | 'high';
export type EnergyPattern = 'morning' | 'evening' | 'steady' | 'variable';
export type Interest = 'Problem-solving' | 'Building things' | 'Deep understanding' | 'Explaining/teaching' | 'Creative work' | 'Business/action' | 'Still exploring';

export interface UserProfile {
    interests: Interest[];
    stage: Stage;
    goal: string;
    time: TimeAvailable;
    pressure: PressureLevel;
    energy: EnergyPattern;
}

export interface ClarityHistory {
    timestamp: string; // ISO Date
    focusZone: string;
    prioritize: string[];
    avoid: string[];
    energyLevel: 'high' | 'medium' | 'low';
}

export interface PersonalData {
    ahaMoments: { date: string; text: string }[];
    treeState: any; // visual tree state, define more specifically if possible
    reflections: { date: string; prompt: string; text: string }[];
    focusSessions: { date: string; duration: number; intention: string }[];
}

export interface PracticeData {
    dailyProbes: { [date: string]: { questions: string[]; responses: string[] } };
    curiosityQuizzes: { quizId: string; takenDate: string; responses: any }[];
}

export interface PatternsData {
    energyFocusCorrelation: any;
    monthlyInsights: string[];
}

export interface AssessmentResult {
    id: string;
    topic: string;
    score: number; // 0-100
    weakPoints: string[];
    strengths: string[];
    timestamp: number;
}

export interface ActiveCourse {
    title: string;
    description: string;
    provider: string;
    startDate: number;
}

export interface UserData {
    name: string;
    email: string;
    profile?: UserProfile;
    clarityHistory?: ClarityHistory[];
    assessments?: AssessmentResult[];
    activeCourse?: ActiveCourse; // Current learning commitment
    studyPlanner?: string[]; // "What to study next" sequence
    suggestedCourses?: any[]; // Cached AI course recommendations
    personal?: PersonalData;
    practice?: PracticeData;
    patterns?: PatternsData;
}
