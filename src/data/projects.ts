export interface Project {slug:string;name:string;status:string;summary:string;stack:string[];problem:string;flow:string[];architecture:string[];decisions:string[];next:string;image?:string;live?:string;source?:string}
export const projects:Project[]=[
  {
    "slug": "careerforge-ai",
    "name": "CareerForge AI",
    "status": "Flagship / personal project",
    "summary": "A workspace for resume review, job matching and application tracking.",
    "stack": [
      "React",
      "TypeScript",
      "Vite",
      "Firebase",
      "Gemini"
    ],
    "problem": "Job seekers switch between resumes, job descriptions, editors and tracking tools.",
    "flow": [
      "Career profile",
      "Resume analysis",
      "Job comparison",
      "Application drafts",
      "Application tracking"
    ],
    "architecture": [
      "React interface",
      "Browser PDF parsing and match heuristics",
      "Firebase workspace / Gemini drafting"
    ],
    "decisions": [
      "Keep match scores transparent rather than presenting them as employer ATS scores.",
      "Use templates as a fallback when AI drafting is unavailable."
    ],
    "next": "Validate signed-in workflows and gather user feedback.",
    "image": "careerforge-live-screenshot.png",
    "live": "https://careerforge-ai.de5.net/",
    "source": "https://github.com/devauchiha001/careerforge-ai-main"
  },
  {
    "slug": "smart-study-ai",
    "name": "Smart Study AI",
    "status": "Academic project",
    "summary": "A study workspace combining AI tutoring, flashcards and progress tracking.",
    "stack": [
      "React",
      "Vite",
      "Firebase",
      "Gemini"
    ],
    "problem": "Study notes, revision schedules and progress are often managed separately.",
    "flow": [
      "Upload notes",
      "Review AI summary",
      "Ask questions",
      "Practice flashcards",
      "Track progress"
    ],
    "architecture": [
      "React interface",
      "Firebase Auth and Firestore",
      "Gemini API"
    ],
    "decisions": [
      "Use spaced repetition for flashcard review.",
      "Combine study sessions and progress in one workspace."
    ],
    "next": "Evaluate learning outcomes and improve accessibility.",
    "image": "smart-study-live-screenshot.png",
    "live": "https://smartstudyapp-ca670.web.app/"
  },
  {
    "slug": "agentready",
    "name": "AgentReady",
    "status": "In development",
    "summary": "An early-stage software project exploring agent-ready workflows.",
    "stack": [],
    "problem": "Project scope and customer needs are still being validated.",
    "flow": [],
    "architecture": [],
    "decisions": [],
    "next": "Validate the target audience and document the working prototype."
  },
  {
    "slug": "mistbay",
    "name": "Mistbay",
    "status": "In development",
    "summary": "A clay-style animated storytelling production project.",
    "stack": [
      "Blender"
    ],
    "problem": "Develop a consistent visual production pipeline for short-form animation.",
    "flow": [
      "Scene preparation",
      "Materials",
      "Animation",
      "Render review"
    ],
    "architecture": [],
    "decisions": [
      "Prioritize a consistent clay visual style."
    ],
    "next": "Validate animation quality and production consistency."
  }
];
