import vm from 'vm';
import { env } from '../config/env.js';
import { getRoleSkills } from '../../../shared/careerRoles.mjs';

const GEMINI_API_KEY = env.geminiApiKey || '';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent?key=${GEMINI_API_KEY}`;

const buildPrompt = (task, context) => ({
  contents: [
    {
      parts: [
        {
          text: `You are a career assistant for SkillBridge. Task: ${task}\nContext:\n${context}\nReturn valid JSON only.`
        }
      ]
    }
  ]
});

const extractJson = (text) => {
  if (!text) {
    return null;
  }

  const match = text.match(/```json\s*([\s\S]*?)\s*```/i) || text.match(/```\s*([\s\S]*?)\s*```/i);
  const candidate = match ? match[1] : text;

  try {
    return JSON.parse(candidate);
  } catch {
    return null;
  }
};

const callGemini = async (task, context) => {
  if (!GEMINI_API_KEY) {
    return {
      success: false,
      message: 'Gemini API key is not configured',
      data: null
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), env.geminiTimeoutMs);

  try {
    const response = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buildPrompt(task, context)),
      signal: controller.signal
    });

    const payload = await response.json();

    if (!response.ok || payload?.error) {
      throw new Error(payload?.error?.message || `Gemini request failed with status ${response.status}`);
    }

    const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      throw new Error('Gemini response did not contain any content');
    }

    const parsed = extractJson(text);

    if (!parsed) {
      throw new Error('Gemini response was not valid JSON');
    }

    return {
      success: true,
      data: parsed
    };
  } catch (error) {
    const message = error.name === 'AbortError'
      ? `Gemini request timed out after ${env.geminiTimeoutMs}ms`
      : error.message;
    console.error(`Gemini call failed (${task}):`, message);
    return {
      success: false,
      message: message || 'Gemini request failed',
      data: null
    };
  } finally {
    clearTimeout(timeout);
  }
};

const technicalCheck = (question = '', answer = '') => {
  const text = `${question} ${answer}`.toLowerCase();
  const checks = [];

  // OOP specific checks
  if (/\b(oop|object[- ]oriented|object oriented)\b/.test(text) || /\bencapsulation\b/.test(text)) {
    const required = ['encapsulation', 'inheritance', 'polymorphism', 'abstraction'];
    const found = [];
    const missing = [];
    const incorrect = [];

    required.forEach((concept) => {
      if (answer.toLowerCase().includes(concept)) {
        found.push(concept);
      } else {
        missing.push(concept);
      }
    });

    // crude incorrect detection examples
    if (/encapsulation[^\n]*expos|encapsulation[^\n]*expose/.test(answer.toLowerCase())) {
      incorrect.push({ concept: 'encapsulation', detail: 'Describes encapsulation as exposing internal state rather than hiding it.' });
    }

    checks.push({ topic: 'OOP', found, missing, incorrect });
  }

  // Big-O / complexity checks
  if (/\b(big[- ]o|time complexity|space complexity|\bO\()\b/i.test(question + ' ' + answer)) {
    const issues = [];
    if (!/o\(n\)/i.test(answer) && !/o\(n log n\)/i.test(answer) && !/o\(1\)/i.test(answer) && !/o\(n\^2\)/i.test(answer)) {
      issues.push('No Big-O notation mentioned');
    }
    checks.push({ topic: 'Complexity', issues });
  }

  return checks;
};

const buildFallbackInterviewQuestions = (resumeText, targetRole, options = {}) => {
  const role = targetRole || 'your target role';
  const resumeSnippet = typeof resumeText === 'string' ? resumeText.slice(0, 180) : '';
  const skills = Array.isArray(options.skills) ? options.skills.map((s) => s.toLowerCase()) : [];
  const projects = Array.isArray(options.projects) ? options.projects.map((p) => p.toLowerCase()) : [];
  const extraProjectQuestions = [];
  const { category, requiredSkills } = getRoleSkills(role);
  const isTechnologyRole = category === 'Technology & IT';

  // If projects mention specific stacks, create tailored questions
  projects.forEach((p) => {
    if (p.includes('python') && p.includes('mysql')) {
      extraProjectQuestions.push(
        'You built a Python + MySQL project — why did you choose Python, and what were the trade-offs?',
        'Describe your database design for the project and how you handled relationships, indexing, and migrations.',
        'Show example SQL queries you used frequently and optimization strategies for slow queries.',
        'How did you handle authentication and session management in that project?',
        'What error handling and recovery strategies did you implement for database failures?',
        'Describe the high-level architecture of the project and how components communicated.',
        'If you were to improve the project today, what changes would you make?' 
      );
    } else if (p.includes('react') || p.includes('frontend')) {
      extraProjectQuestions.push(
        'Why did you choose the framework you used for the frontend project?',
        'How did you structure state management and component boundaries?',
        'What accessibility considerations did you implement?',
        'How did you optimize rendering and improve performance?',
        'Describe the testing strategy for the frontend project (unit/integration/e2e).'
      );
    } else if (p.includes('node') || p.includes('express') || p.includes('backend')) {
      extraProjectQuestions.push(
        'Why did you choose the backend stack for this project?',
        'How did you design the API and handle versioning and errors?',
        'What authentication mechanism did you use and why?',
        'How did you monitor and log production errors?',
        'What data storage choices did you make and why?'
      );
    }
  });

  // Tailor fallback questions to the selected field, including non-technical roles.
  const technicalQuestions = [
    `Describe how you would apply ${requiredSkills[0]} in a ${role} position.`,
    `How would you evaluate the quality of work related to ${requiredSkills[1]}?`,
    `Tell us how you would handle a challenging ${role} task that requires ${requiredSkills[2]}.`,
    `How do you keep your knowledge current in the ${role} field?`,
    'How do you communicate findings, decisions, or progress to people with different backgrounds?'
  ];

  if (skills.includes('sql') || skills.includes('mysql') || skills.includes('postgres') || skills.includes('database')) {
    technicalQuestions.push('Explain how you design database schemas for scalability and maintainability.');
    technicalQuestions.push('How do you optimize SQL queries and indexes?');
  }

  if (skills.includes('python')) {
    technicalQuestions.push('Why choose Python for your project, and which libraries helped you most?');
  }

  return {
    hrQuestions: [
      `Why are you interested in a ${role} position?`,
      'How do you approach learning new tools and technologies?',
      'Tell us about a time you worked well in a team.',
      'How do you handle feedback and criticism?',
      'What motivates you to grow in your career?'
    ],
    technicalQuestions,
    projectQuestions: [
      'Walk us through a project you are proud of and your contribution.',
      'What was the biggest challenge in your most recent project?',
      'How did you measure the success of a project outcome?',
      'What would you improve in one of your previous projects?',
      'How did you collaborate with stakeholders or teammates on the project?',
      ...extraProjectQuestions
    ],
    behavioralQuestions: [
      'Describe a time you disagreed with a teammate. How did you resolve it?',
      'Tell us about a time you missed a deadline. What did you learn?',
      'Give an example of when you had to adapt quickly to a change in priorities.',
      'Describe a situation where you had to persuade someone to see things your way.',
      'Tell us about a time you took initiative without being asked.'
    ],
    codingQuestions: isTechnologyRole ? [
      'How would you approach a practical coding task while keeping the solution clear and testable?',
      'How would you investigate and improve a slow or unreliable software feature?',
      'How would you validate that a software change works as intended?'
    ] : [],
    resumeSummary: resumeSnippet || 'Resume details were provided for interview preparation.'
  };
};

const fallbackExpectedAnswer = (question, category, role) => {
  const target = role || 'the selected role';
  const text = question.toLowerCase();

  if (text.includes('worked well in a team')) {
    return 'In a recent team project, I clarified responsibilities, kept communication open through short progress updates, and helped integrate a teammate\'s work with mine. When we found an issue near a deadline, I worked with the team to isolate it and test the fix. We delivered the feature on time, and the experience reinforced that reliable collaboration means both owning your work and helping the group succeed.';
  }
  if (text.includes('feedback and criticism')) {
    return 'I try to treat feedback as information that improves my work rather than as a personal judgment. For example, after a review showed that my implementation was difficult to test, I asked clarifying questions, refactored the logic into smaller units, and added tests. I then requested a follow-up review to confirm the improvement and carried that lesson into later work.';
  }
  if (text.includes('interested in a') && text.includes('position')) {
    return `I am interested in ${target} because it combines problem-solving with visible value for users. I enjoy turning requirements into clear, accessible, and user-friendly experiences, and I am motivated by the opportunity to keep improving my technical skills while contributing to a team that builds reliable products.`;
  }
  if (text.includes('learning new tools')) {
    return 'I start with the official documentation and a small practical experiment, then apply the tool to a contained task. I compare the result with the existing project conventions, ask experienced teammates for feedback, and document what I learn so the knowledge is useful to the rest of the team.';
  }
  if (text.includes('motivate you to grow')) {
    return 'I am motivated by measurable progress: solving harder problems, making my work more reliable, and seeing users benefit from improvements. I set a focused learning goal, practice it in a real project, and review the outcome so growth is tied to useful results rather than only completing courses.';
  }

  if (category === 'Technical') {
    if (text.includes('scalable solution')) return 'I would separate responsibilities into clear modules, keep APIs and data contracts stable, and measure bottlenecks before optimizing. I would add automated tests, structured logging, and monitoring, then scale the component that is actually under load instead of adding complexity prematurely.';
    if (text.includes('debugging')) return 'I would first make the problem reproducible, capture the exact inputs and error context, and narrow the search with logs or a debugger. After identifying the smallest failing case, I would fix the root cause, add a regression test, and verify that the change does not affect neighboring behavior.';
    if (text.includes('code quality')) return 'I use small focused changes, meaningful names, automated tests, and peer review to keep quality high. I also agree on formatting and architectural conventions with the team, because consistency reduces review noise and makes defects easier to spot.';
    if (text.includes('performance and maintainability')) return 'I prefer the simplest design that meets the measured performance target. If profiling shows a bottleneck, I would optimize that path, document the trade-off, add a performance or regression test, and avoid sacrificing readability for an unverified improvement.';
    if (text.includes('database schemas')) return 'I would model entities and relationships explicitly, enforce integrity with appropriate constraints, and add indexes for common query patterns. I would review query plans with realistic data, keep migrations reversible where practical, and balance normalization with carefully justified read optimizations.';
    if (text.includes('sql queries') || text.includes('indexes')) return 'I would inspect the query plan, filter early, select only required columns, and index fields used by frequent filters, joins, or ordering. I would confirm the improvement with representative data and monitor write cost, storage, and index selectivity rather than adding indexes blindly.';
    if (text.includes('python')) return 'I choose Python when its readable syntax and ecosystem fit the problem. I would keep dependencies focused, use virtual environments and typing where useful, write tests around core behavior, and profile before choosing a library or optimization.';
  }

  if (category === 'Project') {
    if (text.includes('walk us through')) return 'I would explain the project goal, the users it served, my specific responsibilities, the key technical decisions, and the result. I would distinguish my contribution from the team\'s work and support the outcome with evidence such as improved response time, completion rate, reliability, or user feedback.';
    if (text.includes('biggest challenge')) return 'I would describe the constraint that made the problem difficult, the options I considered, and the solution I implemented. I would explain how I collaborated with teammates, what changed in the final result, and the lesson I would apply to a similar project.';
    if (text.includes('measure the success')) return 'I would define success before implementation using a relevant metric, such as task completion, latency, error rate, adoption, or stakeholder satisfaction. I would establish a baseline, compare the result after release, and use the findings to decide what to improve next.';
    if (text.includes('improve in one of')) return 'I would identify one improvement supported by evidence rather than criticize the project generally. For example, I might improve test coverage or simplify a module, explain the expected benefit, and propose an incremental change that preserves current behavior.';
    if (text.includes('collaborate with stakeholders')) return 'I would confirm requirements in writing, share an early version for feedback, and make trade-offs visible when scope or timing changed. Regular demos and clear ownership help stakeholders make timely decisions while keeping the implementation aligned with the user need.';
  }

  if (category === 'Behavioral') {
    if (text.includes('disagreed with a teammate')) return 'I would first understand my teammate\'s reasoning and restate the shared goal. I would compare both options against evidence such as requirements, user impact, and maintainability, then agree on a small test or decision rule. Even when my proposal was not chosen, I would support the decision and document what we learned.';
    if (text.includes('missed a deadline')) return 'I would acknowledge the missed commitment early, explain the concrete cause without making excuses, and agree on a revised priority with the stakeholder. I would then break the remaining work into smaller checkpoints and improve my estimation or risk communication so the same issue is less likely to recur.';
    if (text.includes('adapt quickly')) return 'I would clarify what changed and which existing work is still valuable, then re-order tasks around the new priority. I would communicate the impact on scope and timing, deliver the smallest useful increment, and review the decision afterward to improve how I handle future changes.';
    if (text.includes('persuade someone')) return 'I would learn what the other person values, present the proposal with evidence tied to that concern, and acknowledge legitimate trade-offs. When possible, I would suggest a limited experiment so the decision can be evaluated by results rather than by opinion.';
    if (text.includes('took initiative')) return 'I would identify a problem that affected the team, confirm that it was worth addressing, and propose a small concrete improvement. After completing it, I would share the result and invite feedback so initiative remains aligned with team priorities.';
  }

  if (category === 'Coding') {
    if (text.includes('reusable component')) return 'I would identify the component\'s stable responsibilities, define a small prop interface, and keep presentation separate from business-specific behavior. I would support keyboard and screen-reader use, test states such as loading and errors, and document the intended composition. I would also explain the expected rendering complexity.';
    if (text.includes('rest api')) return 'I would define the resource and HTTP contract first, validate input at the boundary, and return consistent status codes and error shapes. I would enforce authentication and authorization, use a service or controller boundary for business logic, add tests for success and failure cases, and document pagination or filtering if needed.';
    if (text.includes('repeated expensive')) return 'I would measure the repeated work, then cache or precompute results when the inputs and invalidation rules make that safe. Otherwise I would choose an appropriate data structure or algorithm, state the original and improved complexity, and test both correctness and memory use.';
    if (text.includes('errors in a production')) return 'I would validate expected failures, use structured errors with safe client messages, and log enough context for diagnosis without exposing secrets. The service should have consistent HTTP responses, monitoring and alerts for unexpected failures, and tests covering timeouts, dependency failures, and invalid input.';
    if (text.includes('refactor a messy')) return 'I would first characterize current behavior with tests, then make one small structural change at a time while keeping the public contract stable. I would review each step, run the regression suite, and remove duplication only after the behavior is protected.';
  }

  return '';
};

const normalizeInterviewQuestion = (value, category, role) => {
  const item = typeof value === 'string' ? { question: value } : (value || {});
  return {
    question: item.question || '',
    expectedAnswer: item.expectedAnswer || fallbackExpectedAnswer(item.question || '', category, role),
    difficulty: item.difficulty || 'Medium'
  };
};

const normalizeUniqueQuestionSet = (items, category, role, usedAnswers) => items.map((item) => {
  const normalized = normalizeInterviewQuestion(item, category, role);
  const answerKey = normalized.expectedAnswer.trim().toLowerCase();

  if (answerKey && usedAnswers.has(answerKey)) {
    normalized.expectedAnswer = fallbackExpectedAnswer(normalized.question, category, role);
  }

  const fallbackKey = normalized.expectedAnswer.trim().toLowerCase();
  if (fallbackKey && usedAnswers.has(fallbackKey)) {
    normalized.expectedAnswer = '';
  } else if (fallbackKey) {
    usedAnswers.add(fallbackKey);
  }
  return normalized;
});

const normalizeInterviewQuestionSets = (data, role, fallback) => ({
  ...(() => {
    const usedAnswers = new Set();
    return {
      hrQuestions: normalizeUniqueQuestionSet(data.hrQuestions || fallback.hrQuestions, 'HR', role, usedAnswers),
      technicalQuestions: normalizeUniqueQuestionSet(data.technicalQuestions || fallback.technicalQuestions, 'Technical', role, usedAnswers),
      projectQuestions: normalizeUniqueQuestionSet(data.projectQuestions || fallback.projectQuestions, 'Project', role, usedAnswers),
      behavioralQuestions: normalizeUniqueQuestionSet(data.behavioralQuestions || fallback.behavioralQuestions, 'Behavioral', role, usedAnswers),
      codingQuestions: normalizeUniqueQuestionSet(data.codingQuestions || fallback.codingQuestions, 'Coding', role, usedAnswers)
    };
  })(),
  resumeSummary: data.resumeSummary || (typeof fallback.resumeSummary === 'string' ? fallback.resumeSummary : '')
});

const buildFallbackResumeSuggestions = (resumeText, targetRole) => {
  const role = targetRole || 'your target role';
  return {
    suggestions: [
      { category: 'Keywords', suggestion: `Mirror the exact terminology used in ${role} job postings so ATS keyword scans match your resume.` },
      { category: 'Impact', suggestion: 'Quantify achievements with concrete numbers — % improvement, time saved, revenue impact — instead of general duty statements.' },
      { category: 'Tailoring', suggestion: `Rewrite your summary to lead with the skills most relevant to ${role}.` },
      { category: 'Structure', suggestion: 'Use standard section headings (Experience, Education, Skills) so ATS parsers can read every section correctly.' },
      { category: 'Clarity', suggestion: 'Trim filler language and lead every bullet with a strong action verb.' }
    ]
  };
};

export const generateResumeSuggestions = async (resumeText, targetRole) => {
  const prompt = `Analyze this resume and give improvement suggestions for the target role. Resume text: ${resumeText}\nTarget role: ${targetRole}\nReturn ONLY a JSON object with the structure: {"suggestions": [{"category": "string", "suggestion": "string"}]} with 4-6 suggestions.`;

  const result = await callGemini('generate resume suggestions', prompt);

  if (!result.success || !result.data || !Array.isArray(result.data.suggestions)) {
    return { success: true, data: buildFallbackResumeSuggestions(resumeText, targetRole) };
  }

  return { success: true, data: result.data };
};

const buildFallbackCompanies = (role) => {
  const roleQuery = encodeURIComponent(role || 'software engineer');
  const base = [
    { name: 'Microsoft', careersUrl: 'https://careers.microsoft.com/us/en', exampleJob: `https://careers.microsoft.com/us/en/search-results?keywords=${roleQuery}` },
    { name: 'Google', careersUrl: 'https://careers.google.com/jobs/results/', exampleJob: `https://careers.google.com/jobs/results/?q=${roleQuery}` },
    { name: 'Amazon', careersUrl: 'https://www.amazon.jobs/en/', exampleJob: `https://www.amazon.jobs/en/search?base_query=${roleQuery}` },
    { name: 'IBM', careersUrl: 'https://www.ibm.com/careers', exampleJob: 'https://www.ibm.com/careers/search' },
    { name: 'Adobe', careersUrl: 'https://careers.adobe.com/us/en/search-results', exampleJob: `https://careers.adobe.com/us/en/search-results?keywords=${roleQuery}` },
    { name: 'Salesforce', careersUrl: 'https://careers.salesforce.com/en/', exampleJob: 'https://careers.salesforce.com/en/jobs/' },
    { name: 'Infosys', careersUrl: 'https://www.infosys.com/careers.html', exampleJob: 'https://career.infosys.com/joblist' },
    { name: 'TCS', careersUrl: 'https://www.tcs.com/careers', exampleJob: 'https://ibegin.tcs.com/iBegin/jobs/search' },
    { name: 'Accenture', careersUrl: 'https://www.accenture.com/us-en/careers', exampleJob: 'https://www.accenture.com/us-en/careers/jobsearch' },
    { name: 'Atlassian', careersUrl: 'https://www.atlassian.com/company/careers', exampleJob: 'https://www.atlassian.com/company/careers/all-jobs' }
  ];
  // Rotate the list slightly by role so different roles don't always show the same first two.
  const hash = (role || '').split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const offset = hash % base.length;
  return [...base.slice(offset), ...base.slice(0, offset)].slice(0, 6);
};

const buildFallbackRoadmap = (targetRole) => {
  const role = targetRole || 'Software Developer';
  return {
    careerOverview: {
      title: `${role} — Career overview`,
      summary: `A ${role} builds and maintains software products. Typical work includes designing and implementing features, debugging, collaborating with product and design teams, writing tests, and deploying services. Entry-level engineers focus on shipping small features, fixing bugs, and learning internal systems.`,
      responsibilities: [
        'Implement assigned features and bug fixes',
        'Write unit and integration tests',
        'Participate in code reviews',
        'Collaborate with cross-functional teams',
        'Document work and follow team processes'
      ],
      typicalTechnologies: ['JavaScript/TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Docker']
    },
    foundationSkills: [
      { name: 'Programming fundamentals', level: 'Beginner', description: 'Variables, control flow, functions, and data types.' },
      { name: 'Data structures & algorithms', level: 'Beginner', description: 'Arrays, hash maps, trees, sorting, Big-O basics.' },
      { name: 'Object-oriented programming', level: 'Beginner', description: 'Classes, inheritance, encapsulation, polymorphism.' },
      { name: 'Databases', level: 'Beginner', description: 'SQL basics, schema design, CRUD queries.' },
      { name: 'Git & collaboration', level: 'Beginner', description: 'Branching, PRs, merging, and code review workflow.' }
    ],
    currentPhase: 1,
    phases: [
      {
        id: 1,
        title: 'Stage 1 – Fundamentals',
        subtitle: 'Programming fundamentals and core concepts',
        status: 'in_progress',
        duration: '4 weeks',
        milestones: [
          {
            id: 'm1',
            title: 'Programming fundamentals (variables, control flow, functions)',
            completed: false,
            estimatedTime: '2 weeks',
            difficulty: 'Easy',
            prerequisites: [],
            resources: [
              { title: 'CS50 (Harvard)', url: 'https://cs50.harvard.edu/x/2023/' },
              { title: 'freeCodeCamp', url: 'https://www.freecodecamp.org/' }
            ],
            what: 'Learn core programming concepts: variables, control flow, functions, and basic data types.',
            why: 'These fundamentals are the building blocks for any software role and are required to read and write code effectively.',
            howToLearn: [
              { type: 'course', title: 'CS50', url: 'https://cs50.harvard.edu/x/2023/' },
              { type: 'docs', title: 'MDN JavaScript Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide' }
            ],
            howToPractice: [
              'Solve 20 beginner problems on freeCodeCamp',
              'Write small scripts that perform file parsing and basic transformations'
            ],
            howToProve: [
              'Create a GitHub repo with 3 small scripts and a README demonstrating learned concepts'
            ],
            readinessChecklist: [
              { id: 'c_m1_1', text: 'Can write functions and use control flow', completed: false },
              { id: 'c_m1_2', text: 'Understand basic data types and operations', completed: false },
              { id: 'c_m1_3', text: 'Completed at least one beginner project', completed: false }
            ]
          },
          {
            id: 'm2',
            title: 'Data structures & algorithms basics',
            completed: false,
            estimatedTime: '2 weeks',
            difficulty: 'Medium',
            prerequisites: ['Programming fundamentals'],
            resources: [
              { title: 'Grokking Algorithms', url: 'https://www.educative.io/courses/grokking-the-coding-interview' },
              { title: 'LeetCode', url: 'https://leetcode.com/' }
            ],
            what: 'Understand arrays, linked lists, hash maps, trees, and basic algorithmic patterns like two pointers and sliding windows.',
            why: 'Employers evaluate problem solving using these structures; they improve algorithmic thinking and efficiency.',
            howToLearn: [
              { type: 'course', title: 'Grokking the Coding Interview', url: 'https://www.educative.io/courses/grokking-the-coding-interview' },
              { type: 'practice', title: 'LeetCode (Easy/Medium)', url: 'https://leetcode.com/' }
            ],
            howToPractice: [
              'Solve 15 easy LeetCode problems focusing on arrays and hashes',
              'Implement basic data structures from scratch (stack, queue, linked list)'
            ],
            howToProve: [
              'Push solved problems to GitHub with explanations for each solution'
            ],
            readinessChecklist: [
              { id: 'c_m2_1', text: 'Can implement and use arrays, hash maps, linked lists', completed: false },
              { id: 'c_m2_2', text: 'Solved 15 relevant LeetCode problems', completed: false },
              { id: 'c_m2_3', text: 'Can analyze time/space complexity for simple algorithms', completed: false }
            ]
          },
          {
            id: 'm3',
            title: 'Git & GitHub workflow',
            completed: false,
            estimatedTime: '1 week',
            difficulty: 'Easy',
            prerequisites: [],
            resources: [
              { title: 'Git official docs', url: 'https://git-scm.com/doc' },
              { title: 'GitHub Guides', url: 'https://guides.github.com/' }
            ],
            what: 'Learn version control concepts: commits, branches, merges, pull requests.',
            why: 'Daily engineering work relies on version control for collaboration and history tracking.',
            howToLearn: [
              { type: 'docs', title: 'Pro Git book', url: 'https://git-scm.com/book/en/v2' },
              { type: 'guide', title: 'GitHub Guides', url: 'https://guides.github.com/' }
            ],
            howToPractice: [
              'Create branches, open PRs, and merge them in a personal repo',
              'Use Git to revert and inspect history'
            ],
            howToProve: [
              'Have a GitHub repo with a clear commit history and at least one PR merged'
            ],
            readinessChecklist: [
              { id: 'c_m3_1', text: 'Can create and merge branches', completed: false },
              { id: 'c_m3_2', text: 'Can resolve simple merge conflicts', completed: false },
              { id: 'c_m3_3', text: 'Have a repo with PRs and a README', completed: false }
            ]
          }
        ]
      },
      {
        id: 2,
        title: 'Stage 2 – Core Technical Skills',
        subtitle: `Skills required for ${role}`,
        status: 'upcoming',
        duration: '8 weeks',
        milestones: [
          {
            id: 'm4',
            title: 'Master primary language & framework (e.g. JavaScript + React)',
            completed: false,
            estimatedTime: '4 weeks',
            difficulty: 'Medium',
            prerequisites: ['Programming fundamentals'],
            resources: [
              { title: 'React docs', url: 'https://reactjs.org/docs/getting-started.html' },
              { title: 'MDN JavaScript', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript' }
            ],
            what: 'Become proficient with the primary stack used for the role: language syntax, idioms, and the core framework.',
            why: 'Day-to-day impact requires fluency in the primary stack to ship features confidently.',
            howToLearn: [
              { type: 'docs', title: 'React docs', url: 'https://reactjs.org/docs/getting-started.html' },
              { type: 'course', title: 'Frontend Masters / Egghead.io courses', url: 'https://frontendmasters.com/' }
            ],
            howToPractice: [
              'Build 2 small apps (todo, weather) using the framework',
              'Add tests and basic state management'
            ],
            howToProve: [
              'A GitHub repo with at least 2 framework-based apps and clear README'
            ],
            readinessChecklist: [
              { id: 'c_m4_1', text: 'Built at least 2 apps with the framework', completed: false },
              { id: 'c_m4_2', text: 'Can write unit tests and basic integration tests', completed: false },
              { id: 'c_m4_3', text: 'Understand common performance and debugging techniques', completed: false }
            ]
          },
          {
            id: 'm5',
            title: 'APIs & Databases (REST, GraphQL, PostgreSQL)',
            completed: false,
            estimatedTime: '3 weeks',
            difficulty: 'Medium',
            prerequisites: ['Programming fundamentals'],
            resources: [
              { title: 'REST API Tutorial', url: 'https://restfulapi.net/' },
              { title: 'PostgreSQL docs', url: 'https://www.postgresql.org/docs/' }
            ],
            what: 'Learn how to design and consume APIs and interact with relational databases.',
            why: 'Most production services require backend integration and data persistence.',
            howToLearn: [
              { type: 'docs', title: 'REST API Tutorial', url: 'https://restfulapi.net/' },
              { type: 'course', title: 'Build REST APIs with Node.js', url: 'https://www.udemy.com/' }
            ],
            howToPractice: [
              'Build a small API with CRUD endpoints and connect it to PostgreSQL',
              'Implement pagination, filtering, and basic auth'
            ],
            howToProve: [
              'Deployed API with Postman collection and README in GitHub'
            ],
            readinessChecklist: [
              { id: 'c_m5_1', text: 'Implemented CRUD endpoints and DB schema', completed: false },
              { id: 'c_m5_2', text: 'Can write basic SQL queries and migrations', completed: false },
              { id: 'c_m5_3', text: 'Deployed API and shared Postman collection', completed: false }
            ]
          }
        ]
      },
      {
        id: 3,
        title: 'Stage 3 – Advanced Skills',
        subtitle: 'System design, cloud, and production readiness',
        status: 'upcoming',
        duration: '8-12 weeks',
        milestones: [
          {
            id: 'm6',
            title: 'System design fundamentals',
            completed: false,
            estimatedTime: '3 weeks',
            difficulty: 'Hard',
            prerequisites: ['Core Technical Skills'],
            resources: [
              { title: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer' }
            ],
            what: 'Learn basics of scalable system patterns, load balancing, caching, and data partitioning.',
            why: 'Senior roles require designing systems that scale and remain reliable under load.',
            howToLearn: [
              { type: 'repo', title: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer' }
            ],
            howToPractice: [
              'Sketch designs for common systems (URL shortener, chat service) and review trade-offs',
              'Do mock system design interviews with peers'
            ],
            howToProve: [
              'Document a system design for one project in your portfolio and include trade-offs'
            ],
            readinessChecklist: [
              { id: 'c_m6_1', text: 'Can explain common system components and trade-offs', completed: false },
              { id: 'c_m6_2', text: 'Completed 2 mock design problems with peer feedback', completed: false }
            ]
          },
          {
            id: 'm7',
            title: 'Cloud fundamentals (AWS/GCP basics)',
            completed: false,
            estimatedTime: '4 weeks',
            difficulty: 'Medium',
            prerequisites: ['Core Technical Skills'],
            resources: [
              { title: 'AWS Certified Cloud Practitioner', url: 'https://aws.amazon.com/certification/certified-cloud-practitioner/' }
            ],
            what: 'Understand core cloud services: compute, storage, networking, and IAM basics.',
            why: 'Most production systems run in cloud environments; cloud literacy speeds deployment and troubleshooting.',
            howToLearn: [
              { type: 'course', title: 'AWS Cloud Practitioner', url: 'https://aws.amazon.com/certification/certified-cloud-practitioner/' }
            ],
            howToPractice: [
              'Deploy a sample app to a cloud provider and configure basic monitoring',
              'Use cloud console to inspect logs and metrics'
            ],
            howToProve: [
              'Obtain a cloud practitioner badge or add a deployed project to your portfolio'
            ],
            readinessChecklist: [
              { id: 'c_m7_1', text: 'Deployed an app to cloud and accessed logs/metrics', completed: false },
              { id: 'c_m7_2', text: 'Understand basics of IAM and networking', completed: false }
            ]
          }
        ]
      },
      {
        id: 4,
        title: 'Stage 4 – Projects',
        subtitle: 'Build portfolio projects to demonstrate skills',
        status: 'upcoming',
        duration: 'ongoing',
        milestones: [
          {
            id: 'p1',
            title: 'Personal portfolio site',
            completed: false,
            difficulty: 'Easy',
            estimatedTime: '1-2 weeks',
            description: 'A personal site to showcase projects and resume',
            project: {
              whatToBuild: 'Portfolio website with project pages and contact form',
              tech: ['React', 'Tailwind CSS', 'Vite'],
              features: ['Projects list', 'Project detail pages', 'Contact form', 'Resume download'],
              difficulty: 'Easy',
              expectedOutcome: 'Public portfolio linked on LinkedIn and resume',
              githubRequirements: ['README', 'Live demo link', 'Issues and PRs']
            },
            resources: [ { title: 'How to make a portfolio', url: 'https://www.freecodecamp.org/news/how-to-build-a-portfolio/' } ],
            what: 'Create a clean, navigable portfolio that highlights projects and the candidate’s skills.',
            why: 'Portfolios provide tangible proof of ability and make interviews more credible.',
            howToLearn: [
              { type: 'guide', title: 'Portfolio guide', url: 'https://www.freecodecamp.org/news/how-to-build-a-portfolio/' }
            ],
            howToPractice: [
              'Iterate on design, get feedback from peers, and improve accessibility'
            ],
            howToProve: [
              'A live portfolio site and GitHub repo with project code and README'
            ],
            readinessChecklist: [
              { id: 'c_p1_1', text: 'Live site deployed and linked on LinkedIn', completed: false },
              { id: 'c_p1_2', text: 'Repo contains clear README and demo link', completed: false }
            ]
          },
          {
            id: 'p2',
            title: 'Full-stack project (CRUD + Auth)',
            completed: false,
            difficulty: 'Medium',
            estimatedTime: '3-6 weeks',
            description: 'An end-to-end app demonstrating database, API, and frontend skills',
            project: {
              whatToBuild: 'Task manager or job board with authentication',
              tech: ['Node.js', 'Express', 'PostgreSQL', 'React'],
              features: ['Auth', 'CRUD', 'Testing', 'Deployment'],
              difficulty: 'Medium',
              expectedOutcome: 'Deployed app with source code and documentation',
              githubRequirements: ['README with setup', 'Tests', 'CI config']
            },
            resources: [ { title: 'Fullstack tutorial', url: 'https://www.youtube.com/c/FullStackAcademy' } ],
            what: 'Build a full-stack application demonstrating end-to-end development.',
            why: 'Shows ability to design, implement, test, and deploy a real application.',
            howToLearn: [
              { type: 'tutorial', title: 'Fullstack tutorial', url: 'https://www.youtube.com/c/FullStackAcademy' }
            ],
            howToPractice: [
              'Implement authentication, role-based access, tests, and CI pipeline'
            ],
            howToProve: [
              'Deployed app with complete README, tests, and CI status visible in repo'
            ],
            readinessChecklist: [
              { id: 'c_p2_1', text: 'App deployed with working auth and CRUD', completed: false },
              { id: 'c_p2_2', text: 'Repo includes tests and CI setup', completed: false }
            ]
          }
        ]
      },
      {
        id: 5,
        title: 'Stage 5 – Certifications & Courses',
        subtitle: 'Recommended certifications and learning paths',
        status: 'upcoming',
        duration: 'varies',
        milestones: [
          { id: 'c1', title: 'Relevant specialization course (Coursera/Udemy)', completed: false, estimatedTime: '4-8 weeks', difficulty: 'Medium', resources: [ { title: 'Coursera', url: 'https://www.coursera.org/' } ] },
          { id: 'c2', title: 'Cloud cert (AWS/GCP) or role-specific certification', completed: false, estimatedTime: '4-10 weeks', difficulty: 'Hard', resources: [ { title: 'Cloud certs', url: 'https://aws.amazon.com/certification/' } ] }
        ]
      },
      {
        id: 6,
        title: 'Stage 6 – Resume & Portfolio',
        subtitle: 'Polish resume, GitHub, LinkedIn',
        status: 'upcoming',
        duration: '2-4 weeks',
        milestones: [
          { id: 'r1', title: 'Tailor resume for target role', completed: false, estimatedTime: '1 week', difficulty: 'Medium', resources: [ { title: 'Resume tips', url: 'https://www.themuse.com/advice/resume-tips' } ] },
          { id: 'r2', title: 'Polish GitHub repos and README', completed: false, estimatedTime: '1 week', difficulty: 'Medium', resources: [ { title: 'Writing good READMEs', url: 'https://www.makeareadme.com/' } ] }
        ]
      },
      {
        id: 7,
        title: 'Stage 7 – Interview Preparation',
        subtitle: 'Technical, behavioral, and mock interviews',
        status: 'upcoming',
        duration: '4-6 weeks',
        milestones: [
          { id: 'i1', title: 'Practice coding problems daily', completed: false, estimatedTime: 'ongoing', difficulty: 'Medium', resources: [ { title: 'LeetCode', url: 'https://leetcode.com/' } ] },
          { id: 'i2', title: 'System design practice (where applicable)', completed: false, estimatedTime: '3 weeks', difficulty: 'Hard', resources: [ { title: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer' } ] }
        ]
      },
      {
        id: 8,
        title: 'Stage 8 – Job Application',
        subtitle: 'Applying, networking, and tracking',
        status: 'upcoming',
        duration: 'ongoing',
        milestones: [
          { id: 'j1', title: 'Create a target company list and track applications', completed: false, estimatedTime: '1 week', difficulty: 'Easy', resources: [ { title: 'Job tracking spreadsheet', url: 'https://docs.google.com/spreadsheets' } ] },
          { id: 'j2', title: 'Prepare customized cover letters and follow-ups', completed: false, estimatedTime: 'ongoing', difficulty: 'Medium', resources: [ { title: 'Cover letter examples', url: 'https://www.themuse.com/advice/cover-letter-examples' } ] }
        ]
      }
    ],
    technologies: [
      { name: 'JavaScript', priority: 1, level: 'Beginner → Intermediate', why: 'Widely used language for web development; many entry roles require JS skills.' },
      { name: 'React', priority: 2, level: 'Beginner → Intermediate', why: 'Common frontend framework used by many companies.' },
      { name: 'Node.js', priority: 3, level: 'Beginner → Intermediate', why: 'Server-side JavaScript runtime used for APIs and microservices.' }
    ],
    projects: [
      {
        tier: 'Beginner',
        examples: [
          { title: 'Todo App', what: 'Simple CRUD app with authentication', tech: ['React', 'Node.js', 'SQLite/Postgres'], demonstrates: ['Routing', 'State management', 'Basic auth'] }
        ]
      },
      {
        tier: 'Intermediate',
        examples: [
          { title: 'Job Board', what: 'Full-stack CRUD app with search, filters, and deployment', tech: ['React', 'Node.js', 'PostgreSQL', 'Docker'], demonstrates: ['API design', 'DB schema', 'Deployment'] }
        ]
      },
      {
        tier: 'Advanced',
        examples: [
          { title: 'Collaboration Platform', what: 'Multi-user app with real-time updates and file storage', tech: ['React', 'Node.js', 'Redis', 'S3'], demonstrates: ['Scalability', 'Realtime', 'System design'] }
        ]
      }
    ],
    practice: {
      codingPractice: ['LeetCode (Easy → Medium) 30 minutes daily', 'Mock interviews with peers'],
      roleSpecific: ['Build features end-to-end in a codebase', 'Write integration tests for APIs']
    },
    resumePrep: {
      advice: 'Highlight projects with measurable impact, use role-specific keywords, and quantify results. Keep summary concise and tailored to the job description.'
    },
    jobPrep: {
      readyChecklist: ['Completed 3 projects', 'Built at least one deployed app', 'Solved 50 easy/medium DSA problems'],
      recommendedTitles: ['Junior Software Engineer', 'Associate Software Engineer', 'Frontend Developer']
    },
    interviewPrep: {
      technical: ['Practice coding problems on arrays, hashes, strings', 'Learn system design basics for larger roles'],
      behavioral: ['Prepare STAR stories for 6 common behavioral prompts']
    },
    companies: buildFallbackCompanies(role),
    recommendedCourses: [
      { id: 'co1', title: `${role} Fundamentals`, platform: 'Coursera', duration: '4 weeks', level: 'Beginner', progress: 0, url: 'https://www.coursera.org/', priceType: 'Paid' },
      { id: 'co2', title: `Free JavaScript Basics`, platform: 'freeCodeCamp', duration: 'Self-paced', level: 'Beginner', progress: 0, url: 'https://www.freecodecamp.org/', priceType: 'Free' }
    ],
    certificates: [
      { id: 'cert1', title: `${role} Certification`, issuer: 'Industry Body', date: 'In progress', verified: false }
    ]
  };
};

export const generateCareerRoadmap = async (targetRole) => {
  const prompt = `Create a practical, step-by-step career roadmap for someone targeting the role: ${targetRole}. Use only real, well-known, currently-operating companies with their correct official public careers domain for the "companies" field (e.g. careers.google.com, careers.microsoft.com) — never invent a company name or a fabricated job-listing URL; if unsure of an exact deep link, just use the company's main careers homepage. Return ONLY a JSON object with the following structure and field names exactly: {"careerOverview": {"title":"string","summary":"string","responsibilities": ["string"], "typicalTechnologies":["string"]}, "foundationSkills": [{"name":"string","level":"string","description":"string"}], "technologies": [{"name":"string","priority":number,"level":"string","why":"string"}], "projects": [{"tier":"Beginner|Intermediate|Advanced","examples": [{"title":"string","what":"string","tech":["string"],"demonstrates":["string"]}]}], "practice": {"codingPractice":["string"],"roleSpecific":["string"]}, "resumePrep": {"advice":"string"}, "jobPrep": {"readyChecklist":["string"],"recommendedTitles":["string"]}, "interviewPrep": {"technical":["string"],"behavioral":["string"]}, "companies": [{"name":"string","careersUrl":"string","exampleJob":"string"}], "currentPhase": number, "phases": [{"id": number, "title": "string", "subtitle": "string", "status": "completed|in_progress|upcoming", "duration": "string", "milestones": [{"id": "string", "title": "string", "completed": boolean, "estimatedTime": "string", "difficulty":"string","what":"string","why":"string","howToLearn":[{"type":"string","title":"string","url":"string"}],"howToPractice":["string"],"howToProve":["string"],"readinessChecklist":[{"id":"string","text":"string","completed":boolean}]} }], "recommendedCourses": [{"id":"string","title":"string","platform":"string","duration":"string","level":"string","progress":number,"url":"string","priceType":"Free|Paid"}], "certificates": [{"id":"string","title":"string","issuer":"string","date":"string","verified":boolean}] }.`;

  const result = await callGemini('generate career roadmap', prompt);

  if (!result.success || !result.data || !Array.isArray(result.data.phases)) {
    return { success: true, data: buildFallbackRoadmap(targetRole) };
  }

  return { success: true, data: result.data };
};

export const generateInterviewQuestions = async (resumeText, targetRole, options = {}) => {
  // options: { skills: [], projects: [], missingSkills: [], experienceLevel: '' }
  const skillsDesc = Array.isArray(options.skills) && options.skills.length ? `Skills: ${options.skills.join(', ')}` : '';
  const projectsDesc = Array.isArray(options.projects) && options.projects.length ? `Projects: ${options.projects.join('; ')}` : '';
  const missingDesc = Array.isArray(options.missingSkills) && options.missingSkills.length ? `Missing skills: ${options.missingSkills.join(', ')}` : '';
  const expDesc = options.experienceLevel ? `Experience level: ${options.experienceLevel}` : '';

  const prompt = `Generate interview questions tailored to this resume and target role. Resume text: ${resumeText}\nTarget role: ${targetRole}\n${skillsDesc}\n${projectsDesc}\n${missingDesc}\n${expDesc}\nRequirements: return 5 HR questions, 8-12 role-specific technical or professional-knowledge questions, 5 project or work-sample questions, and 5 behavioral questions. Return coding questions only for software-development roles; for other career fields return an empty codingQuestions array. Each array item must be an object with question, expectedAnswer, and difficulty (Easy, Medium, or Hard). Generate each expectedAnswer from its own question and make it specific to the selected role and field. HR answers should cover the exact motivation, teamwork, or feedback topic asked; professional-knowledge answers should explain the relevant discipline; project/work-sample answers should use the actual project topic and ownership; behavioral answers should follow STAR for the stated situation; coding answers, when applicable, should include an algorithm, complexity, and edge cases. Do not assume the candidate works in technology unless the selected role is a software-development role. Return ONLY a JSON object with the structure: {"hrQuestions": [{"question":"string","expectedAnswer":"string","difficulty":"Medium"}], "technicalQuestions": [], "projectQuestions": [], "behavioralQuestions": [], "codingQuestions": [], "resumeSummary": "string"}.`;

  const result = await callGemini('generate interview questions', prompt);

  const fallback = buildFallbackInterviewQuestions(resumeText, targetRole, options);

  if (!result.success || !result.data) {
    return {
      success: true,
      data: normalizeInterviewQuestionSets(fallback, targetRole, fallback)
    };
  }

  return {
    success: true,
    data: normalizeInterviewQuestionSets(result.data, targetRole, fallback)
  };
};

export const evaluateInterviewAnswer = async ({ question = '', answer = '', expected = '', context = '', category = '' } = {}) => {
  // If category indicates behavioral/hr or question looks behavioral, use behavioral rubric
  const isBehavioral = (category && /behav|hr|behavioral|behavior/i.test(category)) || /describe a time|tell us about|give an example|how did you|when you|tell me about a time/i.test(question);

  if (isBehavioral) {
    const prompt = `You are an expert HR interviewer and coach. Evaluate the user's answer to a behavioral interview question using this rubric: Relevance, Clarity, Confidence, Structure, Professionalism, Grammar, Completeness. Score each criterion from 1-10 and provide a short justification for each. Then rewrite the user's answer in STAR format (Situation, Task, Action, Result), producing a concise improved answer and a checklist the user can follow. Return ONLY a JSON object with the structure: {"scores": {"relevance": number, "clarity": number, "confidence": number, "structure": number, "professionalism": number, "grammar": number, "completeness": number}, "overallScore": number, "justifications": {"relevance":"string","clarity":"string","confidence":"string","structure":"string","professionalism":"string","grammar":"string","completeness":"string"}, "starRewrite":"string", "improvementChecklist": ["string"], "tips": ["string"] }.` +
      `\nQuestion: ${question}\nUser answer: ${answer}\nContext: ${context}`;

    const result = await callGemini('evaluate behavioral answer', prompt);

    if (!result.success || !result.data) {
      // Fallback heuristic scoring
      const text = answer || '';
      const words = text.split(/\s+/).filter(Boolean).length;
      const hasSituation = /\b(situation|when|once|while)\b/i.test(text);
      const hasTask = /\b(task|responsible|goal|challenge)\b/i.test(text);
      const hasAction = /\b(I|we|led|implemented|created|designed|built)\b/i.test(text);
      const hasResult = /\b(result|outcome|as a result|improved|reduced|increased|%|\d+)\b/i.test(text);

      const structureScore = hasSituation && hasTask && hasAction && hasResult ? 9 : (hasAction && (hasSituation || hasTask || hasResult) ? 6 : 3);
      const relevance = Math.min(10, Math.round((words / 100) * 5) + (hasAction ? 2 : 0));
      const clarity = Math.min(10, Math.round((words / 120) * 6));
      const confidence = /\b(confident|comfortable|confidently)\b/i.test(text) ? 8 : 6;
      const professionalism = /\b(professional|respect|team|collaborate|stakeholder)\b/i.test(text) ? 8 : 6;
      const grammar = /[.?!]$/.test(text.trim()) ? 8 : 6;
      const completeness = structureScore >= 8 ? 9 : structureScore >= 5 ? 6 : 3;

      const overall = Math.round((relevance + clarity + confidence + structureScore + professionalism + grammar + completeness) / 7);

      // Produce a STAR-style rewrite heuristically
      const situation = hasSituation ? text.match(/(.{0,200})(?=\.|,|$)/)?.[0] || '' : 'Brief context about the situation.';
      const task = hasTask ? text.match(/(responsible for[^.]*|task[^.]*|goal[^.]*|challenge[^.]*).{0,100}/i)?.[0] || '' : 'Explain the task or goal you needed to achieve.';
      const action = hasAction ? text.match(/(I[^.]*|I [a-z]+[^.]*|we [^.]*)/i)?.[0] || '' : 'Describe the specific actions you took.';
      const result = hasResult ? text.match(/(result[^.]*|outcome[^.]*|improved[^.]*|increased[^.]*|reduced[^.]*)/i)?.[0] || '' : 'Share measurable results and impact.';

      const starRewrite = `${situation.trim()} ${task.trim()} ${action.trim()} ${result.trim()}`.trim();

      const checklist = [
        'Start with a one-sentence Situation that sets context',
        'State the Task or challenge you faced',
        'Describe specific Actions you took (use "I" for your role)',
        'Conclude with measurable Results (numbers or impact)'
      ];

      return {
        success: true,
        data: {
          scores: {
            relevance,
            clarity,
            confidence,
            structure: structureScore,
            professionalism,
            grammar,
            completeness
          },
          overallScore: overall,
          justifications: {
            relevance: hasAction ? 'Relevant details present' : 'Missing specific relevant details',
            clarity: clarity >= 7 ? 'Clear and direct' : 'Could be more concise',
            confidence: confidence >= 7 ? 'Generally confident tone' : 'Consider stronger language to show ownership',
            structure: structureScore >= 8 ? 'Well-structured (STAR)' : 'Missing one or more STAR elements',
            professionalism: professionalism >= 7 ? 'Professional tone' : 'Watch for casual language',
            grammar: grammar >= 7 ? 'Minor or no grammar issues' : 'Check sentence structure and punctuation',
            completeness: completeness >= 7 ? 'Complete answer with result' : 'Add measurable outcomes to complete the story'
          },
          starRewrite: starRewrite || 'Situation: ... Task: ... Action: ... Result: ...',
          improvementChecklist: checklist,
          tips: ['Use STAR format', 'Quantify impact', 'Be specific about your role', 'Practice concise storytelling']
        }
      };
    }

    return { success: true, data: result.data };
  }

  // Non-behavioral path: previous generic evaluator
  const prompt = `You are an expert interview evaluator. Compare the user's answer to the question and the expected answer (if provided). Return ONLY a JSON object with the structure: {"result": "Correct|Partially Correct|Incorrect|Needs Improvement", "score": number, "feedback": {"correct": "string","missing": "string","incorrect": "string","improvements": "string"}, "betterAnswer": "string", "tips": ["string"] }.` +
    `\nQuestion: ${question}\nExpected: ${expected}\nUser answer: ${answer}\nContext: ${context}`;

  const result = await callGemini('evaluate interview answer', prompt);
  // run a technical check regardless to supplement Gemini/fallback
  const techChecks = technicalCheck(question, answer);

  if (!result.success || !result.data) {
    // Fallback simple heuristic
    const score = Math.min(10, Math.max(0, Math.round((answer.split(' ').length / 50) * 10)));
    let verdict = score >= 8 ? 'Correct' : score >= 5 ? 'Partially Correct' : score >= 2 ? 'Needs Improvement' : 'Incorrect';
    const feedback = {
      correct: 'Some relevant points were mentioned.',
      missing: 'This answer could include more specifics and metrics.',
      incorrect: '',
      improvements: 'Be concise, use the STAR format for behavioral questions, and include measurable outcomes.'
    };

    // merge technical findings into feedback
    if (Array.isArray(techChecks) && techChecks.length) {
      feedback.technical = techChecks;
      // if OOP missing concepts, adjust verdict and score
      const oop = techChecks.find((t) => t.topic === 'OOP');
      if (oop) {
        const missingCount = (oop.missing || []).length;
        if (missingCount === 0 && (oop.incorrect || []).length === 0) {
          // strong
        } else if (missingCount > 0) {
          // reduce score
          verdict = 'Partially Correct';
        }
      }
    }

    return {
      success: true,
      data: {
        result: verdict,
        score,
        feedback,
        betterAnswer: 'Start with situation, describe task, explain actions, end with results. Include metrics when possible.',
        tips: ['Use STAR format', 'Quantify impact', 'Practice concise storytelling']
      }
    };
  }

  // If Gemini returned structured data, supplement with technical checks
  const out = result.data;
  if (!out.feedback) out.feedback = {};
  if (Array.isArray(techChecks) && techChecks.length) {
    out.feedback.technical = techChecks;
    // if OOP missing concepts, and Gemini marked Correct, downgrade to Partially Correct
    const oop = techChecks.find((t) => t.topic === 'OOP');
    if (oop && oop.missing && oop.missing.length > 0) {
      if (out.result === 'Correct') out.result = 'Partially Correct';
    }
  }

  return { success: true, data: out };
};

export const evaluateCodingSolution = async ({ question = '', code = '', language = 'javascript', tests = [] } = {}) => {
  const prompt = `You are an expert coding interviewer and grader. Task: evaluate the submitted ${language} solution for the following question and tests. Return ONLY a JSON object: {"correctness": "string","score": number,"passed": number,"total": number,"errors": string[],"timeComplexity": "string","spaceComplexity": "string","improvements": "string","optimizedSolution": "string" }.` +
    `\nQuestion: ${question}\nCode:\n${code}\nTests: ${JSON.stringify(tests)}`;

  const result = await callGemini('evaluate coding solution', prompt);

  // technical fallback for JavaScript: syntax check + run tests in a sandboxed vm
  if (!result.success || !result.data) {
    const errors = [];
    let passed = 0;
    const total = Array.isArray(tests) ? tests.length : 0;
    // syntax check
    try {
      // new Function will parse but not execute
      // wrap code to ensure no top-level await
      new Function(code);
    } catch (e) {
      errors.push(`Syntax error: ${e.message}`);
      return {
        success: true,
        data: {
          correctness: 'Incorrect',
          score: 0,
          passed: 0,
          total,
          errors,
          timeComplexity: 'Unknown',
          spaceComplexity: 'Unknown',
          improvements: 'Fix syntax errors first.',
          optimizedSolution: ''
        }
      };
    }

    // run tests if any and language is JS
    if (language.toLowerCase() === 'javascript' && total > 0) {
      for (const t of tests) {
        try {
          const sandbox = {};
          // prepare script: user code followed by invocation returning JSON string
          const input = t.input === undefined ? [] : t.input;
          const call = `;typeof solution==='function' ? solution.apply(null, ${JSON.stringify(input)}) : (typeof main==='function' ? main.apply(null, ${JSON.stringify(input)}) : null)`;
          const script = new vm.Script(code + '\n' + 'result = ' + call + ';');
          const context = vm.createContext(sandbox);
          // set a timeout when running
          script.runInContext(context, { timeout: 1000 });
          const out = sandbox.result;
          const pass = JSON.stringify(out) === JSON.stringify(t.expected);
          if (pass) passed += 1;
          else errors.push(`Test failed. Input: ${JSON.stringify(t.input)} Expected: ${JSON.stringify(t.expected)} Got: ${JSON.stringify(out)}`);
        } catch (e) {
          errors.push(`Runtime error: ${e.message}`);
        }
      }
    }

    const score = total > 0 ? Math.round((passed / total) * 10) : 5;

    // naive complexity heuristics
    let timeComplexity = 'O(n) (heuristic)';
    if (/for\s*\(|while\s*\(/.test(code) && /for\s*\([\s\S]*for\s*\(/.test(code)) timeComplexity = 'O(n^2) (heuristic - nested loops)';
    if (/reduce\(|sort\(/.test(code)) timeComplexity = 'O(n log n) (heuristic)';

    let spaceComplexity = 'O(1) (heuristic)';
    if (/\[\]|new Array|Object\(|{\s*\w+:/.test(code)) spaceComplexity = 'O(n) (heuristic)';

    return {
      success: true,
      data: {
        correctness: passed === total && total > 0 ? 'Correct' : (passed > 0 ? 'Partially Correct' : (errors.length ? 'Incorrect' : 'Unknown')),
        score,
        passed,
        total,
        errors,
        timeComplexity,
        spaceComplexity,
        improvements: 'If tests failed, add edge case handling and validate inputs. Consider algorithmic improvements to reduce nested loops.',
        optimizedSolution: ''
      }
    };
  }

  return { success: true, data: result.data };
};