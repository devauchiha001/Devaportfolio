export const reflections: Record<string,{problem:string;work:string;result:string;wentWrong:string;change:string}> = {
 'careerforge-ai': {
  problem:"I wanted a way to compare my resume with a job description without switching between several tools.",
  work:"I built the resume analysis, job comparison and application tracking workflows, with AI-assisted drafting.",
  result:"A working web application that brings those tasks into one place.",
  wentWrong:"A match score can be misleading if it looks like an employer’s ATS score. I kept the comparison transparent and included template-based drafting as a fallback.",
  change:"I would test the signed-in workflow more thoroughly and collect feedback from people using it."
 },
 'smart-study-ai': {
  problem:"I wanted to bring my study notes, revision and progress together instead of using separate tools.",
  work:"I built an AI tutor, note summaries, spaced-repetition flashcards, study sessions and a progress dashboard.",
  result:"A study application hosted on Firebase, with the core study workflows in one place.",
  wentWrong:"I still need to add a specific debugging example from my development notes.",
  change:"I would improve accessibility and evaluate how well the study workflows help people learn."
 },
 agentready:{
  problem:"I’m exploring how software could fit into agent-driven workflows.",
  work:"I’m developing the project and working out the scope.",
  result:"This is an ongoing project, not a finished product.",
  wentWrong:"I haven’t documented a verified bug or setback here yet.",
  change:"I would validate the intended users and document a working prototype."
 },
 mistbay:{
  problem:"I want a consistent clay-inspired look across an animated story.",
  work:"I’m developing a Blender production workflow and reviewing character, scene and animation tests.",
  result:"A work-in-progress character rig and a short listening performance proof.",
  wentWrong:"The early scarf lining and wrap touched Max’s chin. The fit was revised and checked across the listening performance.",
  change:"I would validate the remaining motion controls and check the forelock clearance during expressions."
 }
};
