const question = (id, text, difficulty, category, expectedAnswer) => ({
  id,
  question: text,
  difficulty,
  category,
  expectedAnswer,
  saved: false,
  practiced: false,
});

export function createInterviewFallback(role = 'your target role') {
  const isTechnical = /developer|engineer|software|programmer|data scientist|cybersecurity/i.test(role);
  const subject = isTechnical ? 'technical challenge' : 'professional challenge';
  return {
    hrQuestions: [
      question('fallback-hr-1', 'Tell me about yourself and the experience most relevant to this role.', 'Easy', 'HR', `Connect your background in ${role} to the role's needs. Choose one relevant achievement, explain your contribution, and close with what you hope to do next.`),
      question('fallback-hr-2', 'Why are you interested in this role and organization?', 'Medium', 'HR', `Describe what attracts you to the responsibilities and organization, then connect those priorities to your experience and goals in ${role}.`),
      question('fallback-hr-3', 'What kind of team environment helps you do your best work?', 'Medium', 'HR', 'Explain the communication, feedback, and collaboration practices that help you contribute. Add a brief example of how you have worked effectively in that environment.'),
    ],
    technicalQuestions: [
      question('fallback-prof-1', `How would you approach an unfamiliar ${subject} in your field?`, 'Medium', 'Technical', `Clarify the desired outcome and constraints first. Break the ${subject} into steps, use evidence or documentation to choose an approach, and validate the result against the requirements.`),
      question('fallback-prof-2', 'Which tools or methods do you rely on to ensure your work is accurate?', 'Easy', 'Technical', 'Name the relevant tools or methods for your discipline, describe how you apply them, and explain how you review or verify the final work.'),
      question('fallback-prof-3', 'How do you keep your professional skills current?', 'Medium', 'Technical', 'Describe a regular learning practice such as formal training, professional communities, or applied projects, and give one example of a skill you recently developed.'),
    ],
    projectQuestions: [
      question('fallback-project-1', `Walk me through a project that best demonstrates your ${role} skills.`, 'Medium', 'Project', 'Set the context and goal, clarify your personal responsibilities, describe the decisions you made, and share the outcome or evidence of impact.'),
      question('fallback-project-2', 'Tell me about a project constraint that changed your original plan.', 'Hard', 'Project', 'Explain the constraint, the options you considered, how you chose a practical adjustment, and what you learned from the result.'),
      question('fallback-project-3', 'How did you decide whether your project was successful?', 'Medium', 'Project', 'State the success criteria you used, how you measured them, and what the results showed. Mention one improvement you would make next time.'),
    ],
    behavioralQuestions: [
      question('fallback-behavior-1', 'Tell me about a time you received difficult feedback.', 'Medium', 'Behavioral', 'Use the STAR structure: give the context, explain the feedback, describe the action you took, and share the outcome and lesson.'),
      question('fallback-behavior-2', 'Describe a time you had to prioritize competing deadlines.', 'Medium', 'Behavioral', 'Explain how you compared impact, urgency, and dependencies, communicated trade-offs, and delivered or renegotiated the most important work.'),
      question('fallback-behavior-3', 'Tell me about a mistake you made and how you handled it.', 'Hard', 'Behavioral', 'Own the mistake without blaming others, describe how you corrected it and informed affected people, then explain the process change that reduced repeat risk.'),
    ],
    codingQuestions: isTechnical ? [
      question('fallback-coding-1', 'How would you find duplicate values in a large collection efficiently?', 'Medium', 'Coding', 'Use a set to track values seen during one pass. Report a value when it is already present; expected time is O(n) and additional space is O(n). Clarify memory limits and input edge cases.'),
      question('fallback-coding-2', 'How would you test a function that parses user-provided input?', 'Medium', 'Coding', 'Cover valid input, empty input, malformed input, boundary values, and representative large inputs. Assert both returned values and errors, and avoid using untrusted input as executable code.'),
    ] : [],
  };
}
