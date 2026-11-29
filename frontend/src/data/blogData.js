export const blogData = [
  {
    id: 'blog_001',
    title: 'How to Beat the ATS: A 2024 Guide to Keyword Optimization',
    slug: 'beat-ats-keyword-optimization-2024',
    excerpt: 'Applicant Tracking Systems reject 75% of resumes before a human ever sees them. Here\'s how to beat the algorithm.',
    content: `
## What is an ATS?

An Applicant Tracking System (ATS) is software used by 99% of Fortune 500 companies to filter resumes before they reach human reviewers.

## Why Keywords Matter

ATS systems scan your resume for specific keywords that match the job description. Without the right keywords, your resume — no matter how impressive — goes straight to the trash folder.

## Step 1: Analyze the Job Description

Copy the job description and identify recurring words and phrases. These are your target keywords. Pay special attention to:
- Required skills and technologies
- Soft skills mentioned multiple times
- Industry-specific terminology

## Step 2: Mirror the Language

Use the exact same terminology as the job description. If they say "React.js" instead of "ReactJS", use "React.js".

## Step 3: Strategic Placement

Place keywords in:
1. **Professional Summary** — highest weight
2. **Skills Section** — explicitly list all relevant skills
3. **Work Experience** — weave keywords naturally into bullet points

## Step 4: Avoid Common Mistakes

- Don't stuff keywords artificially
- Don't use images or tables (ATS can't parse them)
- Don't use headers/footers
- Do use standard section headings

## Conclusion

With the right keyword strategy, you can dramatically increase your resume's chances of passing ATS screening and landing in a recruiter's inbox.
    `,
    author: { name: 'Sarah Chen', avatar: 'SC', role: 'Career Coach' },
    publishedAt: '2024-07-08',
    readTime: '7 min read',
    category: 'Resume Tips',
    tags: ['ATS', 'Keywords', 'Resume', 'Job Search'],
    likes: 342,
    comments: 28,
    featured: true,
  },
  {
    id: 'blog_002',
    title: 'The STAR Method: How to Answer Behavioral Interview Questions Like a Pro',
    slug: 'star-method-behavioral-interviews',
    excerpt: 'Behavioral interviews trip up even the most qualified candidates. Master the STAR framework to tell compelling stories.',
    content: `
## What is the STAR Method?

STAR stands for Situation, Task, Action, and Result. It\'s a structured way to answer behavioral interview questions that showcase your skills with concrete examples.

## Breaking Down STAR

### Situation
Set the scene. Provide enough context for the interviewer to understand the challenge. Be specific — mention the company, team size, or timeline.

### Task
Describe your responsibility in that situation. What was expected of you?

### Action
This is the most important part. Describe exactly what YOU did. Use "I" not "we". Be specific about your approach, decisions, and reasoning.

### Result
Quantify the outcome whenever possible. Numbers make your stories memorable.

## Example: "Tell me about a time you led a difficult project"

**Situation:** "At my previous company, we had a critical payment integration project that was 3 weeks behind schedule with a hard launch deadline."

**Task:** "As the lead developer, I was responsible for getting the team back on track while maintaining code quality."

**Action:** "I reorganized the remaining work into parallel tracks, brought in a contractor for backend support, and implemented daily standups to catch blockers early."

**Result:** "We shipped on time, the integration processed $2M in transactions in its first month with zero critical bugs."

## Common Mistakes

- Being too vague (no specific actions or results)
- Sharing a team achievement without highlighting your personal contribution
- Negative outcomes without showing what you learned
    `,
    author: { name: 'Marcus Reid', avatar: 'MR', role: 'Senior Recruiter' },
    publishedAt: '2024-07-05',
    readTime: '5 min read',
    category: 'Interview Prep',
    tags: ['Interview', 'STAR Method', 'Behavioral', 'Communication'],
    likes: 289,
    comments: 45,
    featured: true,
  },
  {
    id: 'blog_003',
    title: 'Top 10 In-Demand Tech Skills for 2024 (and How to Learn Them Fast)',
    slug: 'top-tech-skills-2024',
    excerpt: 'The tech job market is evolving rapidly. Here are the skills that command top salaries and how to acquire them quickly.',
    content: `## Overview\n\nThe technology landscape shifts constantly. Here are the skills with the highest demand-to-supply ratio in 2024.\n\n## 1. AI/ML Engineering\n\nWith the explosion of LLMs and AI applications, prompt engineering, fine-tuning, and AI integration skills are in massive demand.\n\n## 2. Cloud Architecture (AWS/GCP/Azure)\n\nCloud-native development is now the default. Certifications from major providers significantly boost salary.\n\n## 3. Kubernetes & Container Orchestration\n\nEvery company running microservices needs Kubernetes engineers. Supply is still low relative to demand.\n\n## 4. TypeScript\n\nJavaScript projects at scale increasingly require TypeScript for type safety and maintainability.\n\n## 5. Rust\n\nFor systems programming and WebAssembly, Rust is becoming the go-to language for performance-critical applications.`,
    author: { name: 'Priya Sharma', avatar: 'PS', role: 'Tech Lead' },
    publishedAt: '2024-07-01',
    readTime: '8 min read',
    category: 'Career Growth',
    tags: ['Skills', 'Tech', 'Learning', 'Career'],
    likes: 512,
    comments: 67,
    featured: false,
  },
  {
    id: 'blog_004',
    title: 'LinkedIn Profile Optimization: Getting Recruited Without Applying',
    slug: 'linkedin-profile-optimization',
    excerpt: 'A well-optimized LinkedIn profile can bring opportunities to you. Here\'s the exact formula that works.',
    content: `## Why LinkedIn Matters\n\nRecruiters send 36 connection requests per search on LinkedIn. Your profile is your passive job search engine.\n\n## The Headline Formula\n\nDon\'t just list your title. Use: [Role] | [Specialty] | [Value Proposition]\n\nExample: "Frontend Engineer | React & TypeScript | Building fast, accessible user interfaces"\n\n## The Perfect About Section\n\n- Open with a hook\n- Describe your expertise\n- Mention key accomplishments with numbers\n- Close with a call to action\n\n## Skills Section Strategy\n\nAdd all 50 skills LinkedIn allows. Prioritize skills mentioned in your target job descriptions.`,
    author: { name: 'Jordan Lee', avatar: 'JL', role: 'Career Coach' },
    publishedAt: '2024-06-28',
    readTime: '6 min read',
    category: 'Job Search',
    tags: ['LinkedIn', 'Networking', 'Personal Brand'],
    likes: 421,
    comments: 38,
    featured: false,
  },
  {
    id: 'blog_005',
    title: 'Negotiating Your Salary: Scripts That Actually Work',
    slug: 'salary-negotiation-scripts',
    excerpt: 'Most people leave $10K–$50K on the table by not negotiating. Here are word-for-word scripts to maximize your offer.',
    content: `## The Golden Rule\n\nAlways negotiate. 85% of employers have room to increase their initial offer. The worst they can say is no.\n\n## Script 1: After Receiving the Offer\n\n"Thank you so much for the offer. I\'m really excited about this opportunity and can see myself contributing significantly to the team. Based on my research and experience, I was expecting something in the range of [X]. Is there flexibility there?"\n\n## Script 2: When They Push Back\n\n"I understand the constraints. Given my experience with [specific skill that\'s hard to find], would you be able to make the base salary work if we increased the signing bonus or equity component?"\n\n## Key Principles\n\n- Never give a number first\n- Have data to support your ask\n- Negotiate the entire package, not just base salary\n- Get everything in writing`,
    author: { name: 'Rachel Kim', avatar: 'RK', role: 'Recruiting Manager' },
    publishedAt: '2024-06-20',
    readTime: '9 min read',
    category: 'Career Growth',
    tags: ['Negotiation', 'Salary', 'Offers', 'Career'],
    likes: 678,
    comments: 92,
    featured: false,
  },
  {
    id: 'blog_006',
    title: 'How to Write a Cover Letter That Actually Gets Read',
    slug: 'cover-letter-that-gets-read',
    excerpt: 'Most cover letters are ignored. Discover the framework that makes hiring managers stop and read.',
    content: `## The Cover Letter Problem\n\nMost cover letters are generic, self-focused, and boring. Here\'s how to write one that stands out.\n\n## The Formula\n\n**Paragraph 1:** Open with a specific, compelling hook. Reference something specific about the company.\n\n**Paragraph 2:** Connect your most relevant experience directly to their biggest pain point.\n\n**Paragraph 3:** Show cultural fit. Why this company specifically?\n\n**Closing:** Clear call to action.\n\n## The Golden Rule\n\nEvery sentence should answer: "Why should they care?" Focus on their needs, not your desires.`,
    author: { name: 'Alex Turner', avatar: 'AT', role: 'HR Director' },
    publishedAt: '2024-06-15',
    readTime: '5 min read',
    category: 'Job Search',
    tags: ['Cover Letter', 'Writing', 'Applications'],
    likes: 234,
    comments: 19,
    featured: false,
  },
];
