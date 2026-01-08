import { UserProfile } from '@/types';

interface CompassAdvice {
    focusTitle: string;
    focusDescription: string;
    prioritize: string[];
    avoid: string[];
}

export const generateCompassAdvice = (profile?: UserProfile, currentEnergy: number = 50): CompassAdvice => {
    // Default fallback
    const defaultAdvice = {
        focusTitle: "Information Overload?",
        focusDescription: "Just ignore 90% of the noise. Focus on one small thing today.",
        prioritize: ["Review your syllabus"] as string[],
        avoid: ["Doomscrolling"] as string[]
    };

    if (!profile) return defaultAdvice;

    const { stage, pressure, time, interests, energy } = profile;

    // Adjust logic based on energy (0-100)
    // < 30: Low, > 70: High
    let energyModifier = "";
    if (currentEnergy < 30) energyModifier = "low";
    else if (currentEnergy > 70) energyModifier = "high";

    let advice: CompassAdvice = {
        focusTitle: "Finding your bearings",
        focusDescription: "Take a moment to breathe and reflect.",
        prioritize: ["Clarify your goals", "Explore one topic"],
        avoid: ["Rushing decisions", "Overcommitting"]
    };

    // Rule 1: Early Stage + High Pressure
    if (stage === 'early' && pressure === 'high') {
        advice.focusTitle = "One gentle exploration";
        advice.focusDescription = "With high pressure, simplicity is safety. Pick just one curiosity.";
        advice.prioritize = ["Foundational familiarity", "Low-stakes reading"];
        advice.avoid = ["Multiple commitments", "Expensive courses", "Strict timelines"];
    }
    // Rule 2: Building Interest + Low Time
    else if (interests.includes('Building things') && time === 'low') {
        advice.focusTitle = "Small hands-on practice";
        advice.focusDescription = "You have limited time, so make every minute tangible.";
        advice.prioritize = ["15-min build sessions", "Fixing existing code"];
        advice.avoid = ["Heavy theory upfront", "Large projects", "Tutorial hell"];
    }
    // Rule 3: Final Stage + High Pressure
    else if (stage === 'final' && pressure === 'high') {
        advice.focusTitle = "Focused Execution";
        advice.focusDescription = "Clear the noise. Focus on the one bottleneck holding you back.";
        advice.prioritize = ["Mock interviews", "Polishing portfolio"];
        advice.avoid = ["New technologies", "Distracting side-quests", "Perfectionism"];
    }
    // Rule 4: Early Stage + Low Pressure
    else if (stage === 'early' && pressure === 'low') {
        advice.focusTitle = "Wide Exploration";
        advice.focusDescription = "You have the luxury of curiosity. Follow what pulls you.";
        advice.prioritize = ["Diverse topics", "Fun experiments"];
        advice.avoid = ["Narrowing down too soon", "Worrying about utility"];
    }
    else {
        // Default / Fallback logic
        advice.focusTitle = "Steady Progress";
        advice.focusDescription = `Your ${stage} journey is unique. Trust your ${energy} energy.`;
        advice.prioritize = ["Consistent small steps", "Health over speed"];
        advice.avoid = ["Comparison with others", "Burnout"];
    }

    // Universal adjustments
    if (energy === 'variable') {
        advice.prioritize.push("Short bursts only");
    }

    return advice;
}
