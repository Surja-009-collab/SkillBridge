import { getRoleSkills } from './careerRoles.mjs';

const slug = (value) => String(value)
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '')
  .slice(0, 72);

const course = (id, title, provider, description, category, level, duration, url, skills, lessons) => ({
  id,
  title,
  provider,
  description,
  category,
  level,
  duration,
  url,
  skills,
  lessons: lessons.map((title, index) => ({ id: `${id}-lesson-${index + 1}`, title })),
});

const phase = (title, description, courses) => ({ title, description, courses });

const roleRoadmaps = {
  'Frontend Developer': {
    category: 'Technology & IT',
    phases: [
      phase('Web foundations', 'Learn the markup, styling, and accessibility practices used to build interfaces.', [
        course('frontend-html-css', 'Responsive Web Design Certification', 'freeCodeCamp', 'Build responsive pages while learning semantic HTML, CSS, layouts, and accessibility basics.', 'Responsive web design', 'Beginner', 'Self-paced', 'https://www.freecodecamp.org/learn/2022/responsive-web-design/', ['HTML', 'CSS', 'Responsive Design'], ['Create semantic page structure', 'Style layouts with CSS and responsive breakpoints', 'Build accessible forms and navigation', 'Complete a responsive design project']),
        course('frontend-mdn', 'Learn web development: HTML and CSS', 'MDN Web Docs', 'Use practical guides to understand browser-based document structure, styling, and web accessibility.', 'Web standards', 'Beginner', 'Self-paced', 'https://developer.mozilla.org/en-US/docs/Learn_web_development', ['HTML', 'CSS', 'Accessibility'], ['Review how the web and browser work', 'Practice semantic HTML', 'Build CSS layouts for different screens', 'Audit a page for accessibility']),
      ]),
      phase('JavaScript', 'Add interactive behavior and reliable data handling to browser applications.', [
        course('frontend-javascript', 'JavaScript Algorithms and Data Structures', 'freeCodeCamp', 'Practice JavaScript fundamentals, algorithms, and data structures through interactive lessons and projects.', 'Programming', 'Beginner', 'Self-paced', 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures-v8/', ['JavaScript', 'Data Structures', 'Algorithms'], ['Practice variables, functions, and control flow', 'Work with arrays and objects', 'Use DOM events and browser APIs', 'Complete JavaScript projects']),
        course('frontend-mdn-js', 'JavaScript Guide', 'MDN Web Docs', 'Use the language guide to deepen understanding of JavaScript syntax, objects, promises, and modules.', 'Programming', 'Intermediate', 'Self-paced', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide', ['JavaScript', 'Asynchronous Programming', 'Modules'], ['Review functions and scope', 'Practice objects and classes', 'Handle asynchronous operations', 'Organize code with modules']),
      ]),
      phase('Frameworks and collaboration', 'Build maintainable component interfaces and use professional development workflows.', [
        course('frontend-react', 'Learn React', 'React', 'Follow the official React tutorial to build interactive UIs with components, state, and events.', 'Frontend framework', 'Intermediate', 'Self-paced', 'https://react.dev/learn', ['React', 'Components', 'State'], ['Build components from a design', 'Pass data with props', 'Manage state and events', 'Build a small interactive application']),
        course('frontend-git', 'GitHub Skills', 'GitHub', 'Practice repository collaboration, branches, pull requests, and project workflows in guided exercises.', 'Version control', 'Beginner', 'Self-paced', 'https://skills.github.com/', ['Git', 'GitHub', 'Collaboration'], ['Create and inspect a repository', 'Practice branches and commits', 'Open and review a pull request', 'Document a project for collaborators']),
      ]),
      phase('Portfolio projects', 'Turn your learning into finished, accessible work that others can review.', [
        course('frontend-projects', 'Frontend Mentor Challenges', 'Frontend Mentor', 'Choose realistic interface briefs and build portfolio-ready frontend implementations.', 'Portfolio projects', 'Intermediate', 'Self-paced', 'https://www.frontendmentor.io/challenges', ['Responsive Design', 'Frontend Projects', 'Accessibility'], ['Choose a project brief', 'Plan responsive page structure', 'Build and test the interface', 'Publish a demo and explain design decisions']),
      ]),
      phase('Career preparation', 'Prepare to present frontend work and discuss technical decisions.', [
        course('frontend-interview', 'Frontend Developer Interview Preparation', 'MDN Web Docs', 'Review browser fundamentals, web standards, and practical topics that commonly support frontend interviews.', 'Interview preparation', 'Intermediate', 'Self-paced', 'https://developer.mozilla.org/en-US/docs/Learn_web_development', ['Web Fundamentals', 'Communication', 'Portfolio'], ['Explain a project and your contribution', 'Review HTML, CSS, and JavaScript fundamentals', 'Practice discussing accessibility and tradeoffs', 'Refine a role-focused portfolio and resume']),
      ]),
    ],
  },
  'Data Analyst': {
    category: 'Technology & IT',
    phases: [
      phase('Data foundations', 'Build confidence with spreadsheets, descriptive statistics, and data quality.', [
        course('data-excel', 'Excel training', 'Microsoft Support', 'Learn spreadsheet formulas, tables, charts, and analysis workflows using Microsoft Excel guides.', 'Spreadsheets', 'Beginner', 'Self-paced', 'https://support.microsoft.com/en-us/excel', ['Excel', 'Data Cleaning', 'Reporting'], ['Inspect and structure a dataset', 'Use formulas and lookup functions', 'Summarize records with pivot tables', 'Create a clear spreadsheet report']),
        course('data-statistics', 'Statistics and probability', 'Khan Academy', 'Study descriptive statistics, distributions, sampling, and probability used in practical data analysis.', 'Statistics', 'Beginner', 'Self-paced', 'https://www.khanacademy.org/math/statistics-probability', ['Statistics', 'Data Interpretation', 'Probability'], ['Summarize distributions and variation', 'Interpret samples and populations', 'Practice probability concepts', 'Explain uncertainty in an analysis']),
      ]),
      phase('Query and prepare data', 'Use SQL and Python tools to retrieve, clean, and reshape data.', [
        course('data-sql', 'SQLBolt: Learn SQL', 'SQLBolt', 'Practice SQL queries, filtering, joins, and aggregation through browser-based interactive lessons.', 'Databases', 'Beginner', 'Self-paced', 'https://sqlbolt.com/', ['SQL', 'Databases', 'Data Extraction'], ['Query rows with SELECT and WHERE', 'Aggregate data with GROUP BY', 'Join related tables', 'Answer a business question with SQL']),
        course('data-python', 'Data Analysis with Python', 'freeCodeCamp', 'Use Python and common data tools to import, clean, analyze, and visualize datasets.', 'Python for analysis', 'Intermediate', 'Self-paced', 'https://www.freecodecamp.org/learn/data-analysis-with-python/', ['Python', 'Data Analysis', 'NumPy'], ['Load tabular data in Python', 'Clean values and missing data', 'Calculate summary measures', 'Communicate findings from an analysis']),
        course('data-pandas', 'Pandas User Guide', 'pandas', 'Follow the official user guide for tabular data selection, cleaning, grouping, and reshaping.', 'Python data tools', 'Intermediate', 'Self-paced', 'https://pandas.pydata.org/docs/user_guide/index.html', ['Pandas', 'Data Cleaning', 'DataFrames'], ['Select and filter DataFrame rows', 'Handle missing and inconsistent values', 'Group and reshape data', 'Prepare a reproducible analysis notebook']),
      ]),
      phase('Visualization and reporting', 'Present findings with business intelligence tools and explain what the data supports.', [
        course('data-power-bi', 'Power BI learning paths', 'Microsoft Learn', 'Use Microsoft Learn modules to connect, model, visualize, and share data with Power BI.', 'Business intelligence', 'Intermediate', 'Self-paced', 'https://learn.microsoft.com/en-us/training/powerplatform/power-bi/', ['Power BI', 'Data Visualization', 'Data Modeling'], ['Connect to a data source', 'Prepare and model a dataset', 'Build charts and report pages', 'Explain dashboard findings and limitations']),
      ]),
      phase('Analysis projects', 'Apply the complete analysis process to a question using a real dataset.', [
        course('data-projects', 'Data Analysis Projects', 'Kaggle Learn', 'Practice working with real datasets and publish analysis notebooks for feedback and review.', 'Portfolio projects', 'Intermediate', 'Self-paced', 'https://www.kaggle.com/learn', ['Data Analysis', 'Python', 'Communication'], ['Select a public dataset and question', 'Clean and validate source data', 'Analyze patterns and visualize evidence', 'Publish a reproducible case study']),
      ]),
      phase('Career preparation', 'Communicate analytical reasoning and prepare examples for analyst interviews.', [
        course('data-career', 'Data analytics career resources', 'Google Career Certificates', 'Explore the data analytics learning and career materials from Google Career Certificates.', 'Career preparation', 'Beginner', 'Self-paced', 'https://grow.google/certificates/data-analytics/', ['Analytical Thinking', 'Portfolio', 'Communication'], ['Explain an analysis from question to conclusion', 'Practice discussing data quality', 'Present one portfolio case study', 'Tailor resume evidence to analyst responsibilities']),
      ]),
    ],
  },
  'Cybersecurity Analyst': {
    category: 'Technology & IT',
    phases: [
      phase('Networking and systems', 'Understand networks and operating systems that security teams monitor.', [
        course('cyber-networking', 'Networking Basics', 'Cisco Networking Academy', 'Learn networking concepts, devices, addressing, and common network communication patterns.', 'Networking', 'Beginner', 'Self-paced', 'https://www.netacad.com/courses/networking-basics', ['Networking', 'TCP/IP', 'Network Fundamentals'], ['Identify common network devices', 'Trace how data moves across a network', 'Review addressing and name resolution', 'Document a basic network diagram']),
        course('cyber-linux', 'Introduction to Linux', 'Linux Foundation', 'Build command-line familiarity and understand core Linux system concepts.', 'Linux systems', 'Beginner', 'Self-paced', 'https://training.linuxfoundation.org/training/introduction-to-linux/', ['Linux', 'Command Line', 'Operating Systems'], ['Navigate directories and inspect files', 'Use processes and permissions safely', 'Review system logs', 'Record a basic system inventory']),
      ]),
      phase('Security fundamentals', 'Learn how to reason about threats, vulnerabilities, and defensive controls.', [
        course('cyber-foundations', 'Introduction to Cybersecurity', 'Cisco Networking Academy', 'Study cybersecurity principles, threats, and common protection practices.', 'Cybersecurity', 'Beginner', 'Self-paced', 'https://www.netacad.com/courses/introduction-to-cybersecurity', ['Security Fundamentals', 'Threats', 'Risk'], ['Identify common threat types', 'Describe confidentiality, integrity, and availability', 'Match risks to defensive controls', 'Write a basic security awareness note']),
        course('cyber-owasp', 'OWASP Top 10', 'OWASP', 'Review common web application security risks and practical awareness guidance.', 'Application security', 'Intermediate', 'Self-paced', 'https://owasp.org/www-project-top-ten/', ['Web Security', 'Vulnerabilities', 'Risk Assessment'], ['Review common application risk categories', 'Map a safe example to a risk category', 'Prioritize remediation by impact', 'Write a concise finding and mitigation']),
      ]),
      phase('Security operations', 'Practice defensive monitoring, alert triage, and incident response concepts.', [
        course('cyber-soc', 'SOC Level 1 learning path', 'TryHackMe', 'Work through guided defensive security and security operations center learning exercises.', 'Security operations', 'Intermediate', 'Self-paced', 'https://tryhackme.com/path/outline/soclevel1', ['SOC', 'Alert Triage', 'Log Analysis'], ['Review a security alert and its context', 'Identify useful log sources', 'Separate a false positive from a lead', 'Write a concise triage record']),
        course('cyber-siem', 'Splunk training and education', 'Splunk', 'Use Splunk training materials to learn data search, dashboards, and security monitoring workflows.', 'SIEM', 'Intermediate', 'Self-paced', 'https://www.splunk.com/en_us/training.html', ['SIEM', 'Log Analysis', 'Monitoring'], ['Explore event fields and timestamps', 'Build a basic search for an indicator', 'Summarize events in a dashboard', 'Document a detection hypothesis']),
      ]),
      phase('Incident response projects', 'Apply incident-handling practices to a safe, documented scenario.', [
        course('cyber-incident', 'Computer Security Incident Handling Guide', 'NIST', 'Study incident-response preparation, detection, analysis, containment, and recovery guidance.', 'Incident response', 'Intermediate', 'Self-paced', 'https://csrc.nist.gov/pubs/sp/800/61/r2/final', ['Incident Response', 'Documentation', 'Risk'], ['Outline incident response stages', 'Build a sample event timeline', 'Draft containment and recovery actions', 'Write a post-incident lessons-learned summary']),
      ]),
      phase('Career preparation', 'Demonstrate ethical, careful security analysis and clear communication.', [
        course('cyber-career', 'Cybersecurity career resources', 'NIST NICE', 'Explore cybersecurity work roles and the knowledge and skills associated with them.', 'Career preparation', 'Beginner', 'Self-paced', 'https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center', ['Security Communication', 'Professional Practice', 'Portfolio'], ['Map experience to security work roles', 'Prepare a sanitized lab write-up', 'Practice explaining a security incident', 'Review responsible and ethical practice']),
      ]),
    ],
  },
  'UI/UX Designer': {
    category: 'Design & Creative',
    phases: [
      phase('UX foundations and research', 'Understand user-centered design and learn to gather evidence about user needs.', [
        course('ux-google-foundations', 'Google UX Design Certificate', 'Google / Coursera', 'Explore UX foundations, design process, accessibility, and portfolio-oriented project work.', 'UX design', 'Beginner', 'Self-paced', 'https://www.coursera.org/professional-certificates/google-ux-design', ['UX Fundamentals', 'Design Process', 'Accessibility'], ['Describe the UX design process', 'Identify users and their needs', 'Review accessibility considerations', 'Frame a design problem statement']),
        course('ux-research', 'UX Research Methods', 'Interaction Design Foundation', 'Learn about user research approaches for understanding people, contexts, and design opportunities.', 'User research', 'Beginner', 'Self-paced', 'https://www.interaction-design.org/courses/user-research-methods-and-best-practices', ['User Research', 'Interviews', 'Usability Testing'], ['Choose a research question', 'Plan an interview or observation', 'Synthesize notes into themes', 'Summarize user needs with evidence']),
      ]),
      phase('Information architecture and wireframes', 'Turn research into clear page structure and low-fidelity interface layouts.', [
        course('ux-wireframes', 'Wireframing and prototyping', 'Figma', 'Use Figma design and prototyping guidance to structure flows and make early interface concepts.', 'Wireframing', 'Beginner', 'Self-paced', 'https://help.figma.com/hc/en-us/categories/360002051613-Design-and-prototype', ['Wireframing', 'Information Architecture', 'User Flows'], ['Map a user task into a flow', 'Sketch page hierarchy', 'Create low-fidelity wireframes', 'Review the layout against user needs']),
        course('ux-figma', 'Figma Learn', 'Figma', 'Learn interface design workflows using Figma’s official tutorials and product guidance.', 'Design tools', 'Beginner', 'Self-paced', 'https://www.figma.com/resource-library/', ['Figma', 'Interface Design', 'Components'], ['Set up a design file and frames', 'Use layout, type, and color styles', 'Create reusable components', 'Prepare a file for review and handoff']),
      ]),
      phase('Prototyping and design systems', 'Test interactions and create consistent, reusable interface patterns.', [
        course('ux-prototyping', 'Prototype interactions', 'Figma', 'Practice connecting screens and modeling interaction behavior in a clickable prototype.', 'Prototyping', 'Intermediate', 'Self-paced', 'https://help.figma.com/hc/en-us/categories/360002051613-Design-and-prototype', ['Prototyping', 'Interaction Design', 'Usability Testing'], ['Connect screens into a task flow', 'Add interaction states', 'Run a short usability walkthrough', 'Refine the prototype from observations']),
        course('ux-design-systems', 'Design systems resources', 'Material Design', 'Study guidance for consistent components, visual foundations, and design system documentation.', 'Design systems', 'Intermediate', 'Self-paced', 'https://m3.material.io/', ['Design Systems', 'Components', 'Visual Design'], ['Review design tokens and foundations', 'Document a small component set', 'Check component states and accessibility', 'Apply system patterns to a prototype']),
      ]),
      phase('UX portfolio', 'Show the reasoning behind a design, not only its final screens.', [
        course('ux-portfolio', 'UX case study and portfolio guidance', 'Google UX Design Certificate', 'Use UX case study practices to present process, evidence, iteration, and outcomes.', 'Portfolio', 'Intermediate', 'Self-paced', 'https://www.coursera.org/professional-certificates/google-ux-design', ['UX Portfolio', 'Communication', 'Design Rationale'], ['Choose a project with a clear user need', 'Show research and design iterations', 'Explain testing and tradeoffs', 'Publish an accessible case study']),
      ]),
      phase('Career preparation', 'Practice presenting design work and collaborating with product teams.', [
        course('ux-career', 'UX career development resources', 'Interaction Design Foundation', 'Explore professional UX guidance for portfolios, collaboration, and design career development.', 'Career preparation', 'Intermediate', 'Self-paced', 'https://www.interaction-design.org/literature/topics/ux-design', ['Presentation', 'Collaboration', 'Portfolio'], ['Present a case study in a short review', 'Explain decisions using user evidence', 'Practice design critique and feedback', 'Tailor portfolio examples to a role']),
      ]),
    ],
  },
  'Digital Marketing Specialist': {
    category: 'Marketing & Media',
    phases: [
      phase('Marketing foundations', 'Understand audiences, value propositions, channels, and campaign objectives.', [
        course('marketing-inbound', 'Digital Marketing Certification', 'HubSpot Academy', 'Learn digital marketing fundamentals, content, inbound strategy, and campaign planning.', 'Digital marketing', 'Beginner', 'Self-paced', 'https://academy.hubspot.com/courses/digital-marketing', ['Marketing Fundamentals', 'Campaign Planning', 'Audience Research'], ['Define an audience and objective', 'Map a customer journey', 'Choose suitable channels', 'Draft a simple campaign brief']),
        course('marketing-content', 'Content Marketing Certification', 'HubSpot Academy', 'Study content planning, creation, promotion, and measurement for marketing goals.', 'Content marketing', 'Beginner', 'Self-paced', 'https://academy.hubspot.com/courses/content-marketing', ['Content Marketing', 'Content Strategy', 'Writing'], ['Research audience needs', 'Plan useful content topics', 'Draft and optimize a content piece', 'Set measures for content performance']),
      ]),
      phase('Search and social channels', 'Build channel-specific skills for organic search and social publishing.', [
        course('marketing-seo', 'SEO Starter Guide', 'Google Search Central', 'Follow Google guidance for discoverable, useful content and search-friendly site structure.', 'SEO', 'Beginner', 'Self-paced', 'https://developers.google.com/search/docs/fundamentals/seo-starter-guide', ['SEO', 'Keyword Research', 'Content Optimization'], ['Review search intent and keywords', 'Improve titles and page structure', 'Check technical discoverability', 'Create an SEO improvement checklist']),
        course('marketing-social', 'Social Media Marketing Certification', 'HubSpot Academy', 'Learn social strategy, content planning, publishing, and measurement across social platforms.', 'Social media marketing', 'Beginner', 'Self-paced', 'https://academy.hubspot.com/courses/social-media', ['Social Media Marketing', 'Content Planning', 'Community Management'], ['Set social goals and audience', 'Plan a channel-appropriate content calendar', 'Draft posts with a consistent brand voice', 'Choose engagement and reach measures']),
      ]),
      phase('Paid campaigns and measurement', 'Plan paid advertising and measure campaign outcomes using analytics.', [
        course('marketing-google-ads', 'Google Ads training', 'Google Skillshop', 'Use Google’s official training to learn campaign setup, targeting, and measurement concepts.', 'Paid advertising', 'Intermediate', 'Self-paced', 'https://skillshop.withgoogle.com/', ['Google Ads', 'Campaign Management', 'Budgeting'], ['Select a campaign objective', 'Review keyword and audience targeting', 'Plan a budget and ad group', 'Evaluate campaign results against goals']),
        course('marketing-analytics', 'Google Analytics training', 'Google Skillshop', 'Learn analytics concepts and reporting workflows for evaluating digital activity.', 'Marketing analytics', 'Intermediate', 'Self-paced', 'https://skillshop.withgoogle.com/', ['Google Analytics', 'Analytics', 'Reporting'], ['Define useful conversion events', 'Review acquisition and engagement reports', 'Compare campaign performance', 'Write a concise insights report']),
      ]),
      phase('Marketing projects', 'Apply channel planning, content, and measurement to an integrated campaign brief.', [
        course('marketing-project', 'Marketing campaign project', 'HubSpot Academy', 'Use HubSpot’s practical marketing coursework to structure and evaluate a sample campaign.', 'Portfolio project', 'Intermediate', 'Self-paced', 'https://academy.hubspot.com/courses/marketing', ['Campaign Planning', 'SEO', 'Analytics'], ['Write a campaign brief for a clear audience', 'Create an SEO and social content plan', 'Specify paid campaign assumptions', 'Present success measures and next steps']),
      ]),
      phase('Career preparation', 'Prepare a portfolio that demonstrates strategy, execution, and measurable learning.', [
        course('marketing-career', 'Marketing career resources', 'American Marketing Association', 'Explore professional marketing resources and career development guidance.', 'Career preparation', 'Intermediate', 'Self-paced', 'https://www.ama.org/topics/career-development/', ['Communication', 'Portfolio', 'Marketing Strategy'], ['Select campaign work samples', 'Explain your role and decisions', 'Describe measures and limitations', 'Tailor portfolio and resume to the role']),
      ]),
    ],
  },
  'Accountant': {
    category: 'Finance & Commerce',
    phases: [
      phase('Accounting foundations', 'Learn the accounting cycle, core terms, and how transactions affect records.', [
        course('accounting-basics', 'Accounting Fundamentals', 'AccountingCoach', 'Study accounting basics, debits and credits, and the accounting cycle with practice explanations.', 'Accounting', 'Beginner', 'Self-paced', 'https://www.accountingcoach.com/accounting-basics/explanation', ['Accounting Fundamentals', 'Bookkeeping', 'Accounting Cycle'], ['Identify account types', 'Record example transactions', 'Apply debits and credits', 'Trace entries through the accounting cycle']),
        course('accounting-financial', 'Financial Accounting', 'OpenLearn', 'Explore financial accounting and how organizations record and communicate financial information.', 'Financial accounting', 'Beginner', 'Self-paced', 'https://www.open.edu/openlearn/money-business/introduction-bookkeeping-and-accounting/content-section-0', ['Financial Accounting', 'Financial Statements', 'Reporting'], ['Review the purpose of financial statements', 'Prepare a simple income statement', 'Understand balance sheet relationships', 'Explain how records support decisions']),
      ]),
      phase('Accounting tools and compliance', 'Practice spreadsheet workflows and learn accounting software and tax concepts.', [
        course('accounting-excel', 'Excel training', 'Microsoft Support', 'Use Excel guides for formulas, tables, reconciliation, and preparing structured workbooks.', 'Accounting spreadsheets', 'Beginner', 'Self-paced', 'https://support.microsoft.com/en-us/excel', ['Excel', 'Reconciliation', 'Data Accuracy'], ['Use formulas to calculate totals', 'Reconcile two sets of records', 'Use validation to reduce input errors', 'Format a reviewable accounting workbook']),
        course('accounting-tally', 'Tally Education resources', 'Tally Education', 'Explore learning resources for Tally accounting and business management software.', 'Accounting software', 'Beginner', 'Self-paced', 'https://tallyeducation.com/', ['Tally', 'Accounting Software', 'Bookkeeping'], ['Navigate the accounting software workspace', 'Set up a sample ledger structure', 'Record sample business transactions', 'Review generated accounting reports']),
        course('accounting-gst', 'GST learning resources', 'Goods and Services Tax Network', 'Use official GST portal guidance to understand registration, returns, and compliance workflows.', 'GST', 'Intermediate', 'Self-paced', 'https://www.gst.gov.in/help/', ['GST', 'Tax Compliance', 'Documentation'], ['Review GST registration guidance', 'Understand the return filing workflow', 'Organize source documents for a filing', 'Check official guidance for a sample scenario']),
      ]),
      phase('Financial reporting', 'Prepare and review financial reports with attention to evidence and consistency.', [
        course('accounting-reporting', 'IFRS educational materials', 'IFRS Foundation', 'Review educational materials and standards resources related to financial reporting.', 'Financial reporting', 'Intermediate', 'Self-paced', 'https://www.ifrs.org/issued-standards/list-of-standards/', ['Financial Reporting', 'Accounting Standards', 'Documentation'], ['Identify relevant reporting guidance', 'Review a sample financial statement', 'Check supporting evidence and consistency', 'Document a reporting review']),
      ]),
      phase('Accounting practice', 'Apply transaction processing, reconciliation, and reporting to a small case.', [
        course('accounting-case', 'Accounting practice problems', 'AccountingCoach', 'Reinforce accounting concepts with practical questions and worked explanations.', 'Applied accounting', 'Intermediate', 'Self-paced', 'https://www.accountingcoach.com/accounting-basics/explanation', ['Reconciliation', 'Financial Statements', 'Accuracy'], ['Organize a sample transaction set', 'Post transactions and reconcile balances', 'Prepare a basic reporting pack', 'Document checks and unresolved items']),
      ]),
      phase('Career preparation', 'Demonstrate careful recordkeeping, confidentiality, and clear financial communication.', [
        course('accounting-career', 'Accounting career resources', 'AICPA & CIMA', 'Explore accounting career pathways, professional capabilities, and career development resources.', 'Career preparation', 'Beginner', 'Self-paced', 'https://www.aicpa-cima.com/resources/landing/career-development', ['Professional Ethics', 'Communication', 'Accounting'], ['Prepare a concise accounting work example', 'Practice explaining a reconciliation', 'Review professional ethics expectations', 'Tailor a resume to an accounting role']),
      ]),
    ],
  },
  Teacher: {
    category: 'Education',
    phases: [
      phase('Teaching foundations', 'Understand how learners develop and how teachers support a positive learning environment.', [
        course('teacher-foundations', 'Education and development courses', 'OpenLearn', 'Explore free learning materials about education, learning, and development.', 'Teaching fundamentals', 'Beginner', 'Self-paced', 'https://www.open.edu/openlearn/education-development', ['Teaching Fundamentals', 'Learning Theory', 'Student Support'], ['Review how learners build understanding', 'Connect a learning theory to practice', 'Identify learner needs and prior knowledge', 'Reflect on inclusive teaching choices']),
        course('teacher-classroom', 'Classroom management resources', 'Edutopia', 'Explore educator resources on classroom routines, relationships, and supportive learning environments.', 'Classroom management', 'Beginner', 'Self-paced', 'https://www.edutopia.org/topic/classroom-management', ['Classroom Management', 'Communication', 'Student Support'], ['Establish clear classroom routines', 'Plan positive behavior supports', 'Respond constructively to disruption', 'Reflect on classroom climate']),
      ]),
      phase('Lesson planning and assessment', 'Plan purposeful lessons and check that learners are making progress.', [
        course('teacher-lesson-plans', 'Lesson planning resources', 'British Council TeachingEnglish', 'Use teacher development resources and classroom materials to plan clear learning activities.', 'Lesson planning', 'Beginner', 'Self-paced', 'https://www.teachingenglish.org.uk/professional-development/teachers/planning-lessons', ['Lesson Planning', 'Curriculum Design', 'Instruction'], ['Write measurable learning objectives', 'Sequence lesson activities', 'Select materials for learner needs', 'Prepare a lesson plan and timing']),
        course('teacher-assessment', 'Assessment resources', 'Education Endowment Foundation', 'Review evidence-informed resources for assessment and feedback in teaching.', 'Assessment methods', 'Intermediate', 'Self-paced', 'https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/teacher-feedback-to-improve-pupil-learning', ['Assessment', 'Feedback', 'Learning Outcomes'], ['Choose checks for understanding', 'Use formative assessment evidence', 'Give actionable feedback', 'Adapt a lesson based on learner progress']),
      ]),
      phase('Educational technology', 'Use digital tools to support teaching goals and learner participation.', [
        course('teacher-edtech', 'Google for Education Learning Center', 'Google for Education', 'Explore educator-created teaching materials and learning resources for Google classroom tools.', 'Educational technology', 'Beginner', 'Self-paced', 'https://edu.google.com/intl/ALL_us/learning-center/', ['Educational Technology', 'Digital Learning', 'Collaboration'], ['Select a tool for a teaching goal', 'Create a digital learning activity', 'Plan inclusive access and participation', 'Review privacy and classroom policies']),
      ]),
      phase('Teaching practice', 'Bring planning, instruction, and assessment together in a reflective teaching sample.', [
        course('teacher-practice', 'TeachingEnglish classroom resources', 'British Council TeachingEnglish', 'Explore practical classroom activities and professional development materials for teachers.', 'Teaching practice', 'Intermediate', 'Self-paced', 'https://www.teachingenglish.org.uk/teaching-resources', ['Instruction', 'Classroom Practice', 'Reflection'], ['Plan a short teaching sequence', 'Prepare materials and learner instructions', 'Deliver or rehearse a sample lesson', 'Reflect on evidence and possible adaptations']),
      ]),
      phase('Career preparation', 'Prepare examples that show care, planning, and responsiveness to learners.', [
        course('teacher-career', 'Teacher career resources', 'UNESCO', 'Explore resources on teacher development, education practice, and professional learning.', 'Career preparation', 'Beginner', 'Self-paced', 'https://www.unesco.org/en/teachers', ['Communication', 'Professional Practice', 'Portfolio'], ['Assemble a lesson-plan sample', 'Describe an assessment and its impact', 'Prepare examples of inclusive practice', 'Tailor a teaching resume and interview examples']),
      ]),
    ],
  },
  'Mechanical Engineer': {
    category: 'Engineering',
    phases: [
      phase('Engineering drawing and design', 'Interpret technical drawings and communicate mechanical design intent.', [
        course('mechanical-drawing', 'Engineering drawing resources', 'NPTEL', 'Explore engineering drawing and graphics course materials from engineering educators.', 'Engineering drawing', 'Beginner', 'Self-paced', 'https://nptel.ac.in/courses/112103019', ['Engineering Drawing', 'Technical Communication', 'Geometry'], ['Interpret orthographic views', 'Practice dimensioning conventions', 'Read a sectional drawing', 'Prepare a clear component drawing']),
        course('mechanical-cad', 'Autodesk Fusion learning', 'Autodesk', 'Use official Fusion learning resources to model parts and assemblies for engineering design.', 'CAD', 'Beginner', 'Self-paced', 'https://www.autodesk.com/learn/ondemand/collection/fusion-360-design', ['CAD', '3D Modeling', 'Technical Drawing'], ['Create and constrain a 2D sketch', 'Model a mechanical component', 'Create an assembly and drawing', 'Review dimensions and model intent']),
      ]),
      phase('CAD tools and mechanical design', 'Build practical CAD and design skills for mechanical components and assemblies.', [
        course('mechanical-solidworks', 'SOLIDWORKS tutorials', 'SOLIDWORKS', 'Follow official tutorials for part modeling, assemblies, and drawing documentation.', 'Mechanical CAD', 'Intermediate', 'Self-paced', 'https://my.solidworks.com/training', ['SOLIDWORKS', 'CAD', 'Mechanical Design'], ['Model a parametric part', 'Build and constrain an assembly', 'Create a manufacturing drawing', 'Check design changes and dependencies']),
        course('mechanical-design', 'Machine design course materials', 'NPTEL', 'Study machine design concepts through course resources from engineering faculty.', 'Mechanical design', 'Intermediate', 'Self-paced', 'https://nptel.ac.in/courses/112105124', ['Mechanical Design', 'Materials', 'Design Calculations'], ['Identify design requirements and loads', 'Select an appropriate material', 'Perform a basic design calculation', 'Document assumptions and safety factors']),
      ]),
      phase('Manufacturing and materials', 'Connect design decisions with materials, manufacturing processes, and quality.', [
        course('mechanical-manufacturing', 'Manufacturing processes', 'MIT OpenCourseWare', 'Study manufacturing processes and their engineering constraints using open course materials.', 'Manufacturing', 'Intermediate', 'Self-paced', 'https://ocw.mit.edu/courses/2-008-design-and-manufacturing-ii-spring-2004/', ['Manufacturing Fundamentals', 'Materials', 'Quality'], ['Compare common manufacturing processes', 'Relate material choice to process', 'Identify tolerances and quality checks', 'Select a process for a sample part']),
        course('mechanical-materials', 'Materials science and engineering', 'MIT OpenCourseWare', 'Explore course materials on material properties, structure, and engineering applications.', 'Materials science', 'Intermediate', 'Self-paced', 'https://ocw.mit.edu/courses/3-091sc-introduction-to-solid-state-chemistry-fall-2010/', ['Materials Science', 'Material Properties', 'Engineering'], ['Relate structure to material properties', 'Compare materials for an application', 'Review failure and durability considerations', 'Justify a material selection']),
      ]),
      phase('Mechanical engineering projects', 'Create a documented design sample from requirements through drawing and review.', [
        course('mechanical-projects', 'Engineering design project resources', 'ASME', 'Explore engineering design and professional resources for mechanical engineering practice.', 'Design project', 'Intermediate', 'Self-paced', 'https://www.asme.org/topics-resources/content/design-engineering', ['Mechanical Design', 'CAD', 'Project Documentation'], ['Define a mechanical design problem', 'Develop and compare concepts', 'Model and document the selected design', 'Present constraints, tests, and next steps']),
      ]),
      phase('Career preparation', 'Present technical decisions, safety awareness, and design work clearly.', [
        course('mechanical-career', 'Engineering career resources', 'ASME', 'Review professional resources for mechanical engineers and early-career development.', 'Career preparation', 'Beginner', 'Self-paced', 'https://www.asme.org/topics-resources/content/career-development', ['Technical Communication', 'Safety', 'Portfolio'], ['Prepare a concise project walkthrough', 'Explain calculations and assumptions', 'Discuss safety and quality considerations', 'Tailor a technical resume and interview examples']),
      ]),
    ],
  },
  'Business Analyst': {
    category: 'Business & Management',
    phases: [
      phase('Business analysis foundations', 'Learn how analysts identify business needs and support effective change.', [
        course('ba-foundations', 'Business Analysis Fundamentals', 'IIBA', 'Explore business analysis practices, role expectations, and professional resources from IIBA.', 'Business analysis', 'Beginner', 'Self-paced', 'https://www.iiba.org/business-analysis-blogs/', ['Business Analysis', 'Problem Solving', 'Stakeholders'], ['Define a business need and desired outcome', 'Identify stakeholders and their concerns', 'Separate symptoms from root problems', 'Document an initial analysis plan']),
        course('ba-requirements', 'Requirements and user stories', 'Atlassian', 'Learn practical approaches to gathering, documenting, and managing requirements with project teams.', 'Requirements analysis', 'Beginner', 'Self-paced', 'https://www.atlassian.com/agile/product-management/requirements', ['Requirements Gathering', 'User Stories', 'Communication'], ['Prepare stakeholder questions', 'Write clear functional requirements', 'Create user stories with acceptance criteria', 'Review and prioritize requirements']),
      ]),
      phase('Data analysis tools', 'Use spreadsheets and SQL to explore business information and validate decisions.', [
        course('ba-excel', 'Excel training', 'Microsoft Support', 'Practice spreadsheet tools for organizing business data, analysis, and reporting.', 'Business spreadsheets', 'Beginner', 'Self-paced', 'https://support.microsoft.com/en-us/excel', ['Excel', 'Data Analysis', 'Reporting'], ['Clean and organize source data', 'Summarize with formulas and pivot tables', 'Validate assumptions and totals', 'Create a business-ready report']),
        course('ba-sql', 'SQLBolt: Learn SQL', 'SQLBolt', 'Use interactive exercises to query and combine relational data for business questions.', 'Business data', 'Beginner', 'Self-paced', 'https://sqlbolt.com/', ['SQL', 'Data Extraction', 'Databases'], ['Filter records for a business question', 'Aggregate results by category', 'Join related business tables', 'Check query results for consistency']),
        course('ba-powerbi', 'Power BI learning paths', 'Microsoft Learn', 'Learn to prepare data, build Power BI reports, and share business insights.', 'Business intelligence', 'Intermediate', 'Self-paced', 'https://learn.microsoft.com/en-us/training/powerplatform/power-bi/', ['Power BI', 'Data Visualization', 'Business Reporting'], ['Connect and prepare a business dataset', 'Build an understandable data model', 'Create a dashboard for stakeholders', 'Present an insight with context']),
      ]),
      phase('Process modeling', 'Map current processes and make change proposals that can be reviewed.', [
        course('ba-process', 'BPMN and process modeling', 'Camunda', 'Use Camunda’s BPMN documentation to understand and model business processes.', 'Process modeling', 'Intermediate', 'Self-paced', 'https://docs.camunda.org/manual/latest/reference/bpmn20/', ['Process Modeling', 'BPMN', 'Process Improvement'], ['Identify process boundaries and actors', 'Model a current-state workflow', 'Locate handoffs and bottlenecks', 'Propose and validate a future-state process']),
      ]),
      phase('Business analysis project', 'Combine requirements, process, and data analysis in a practical case study.', [
        course('ba-project', 'Business analysis case practice', 'IIBA', 'Use IIBA professional resources to frame analysis work and communicate recommendations.', 'Applied business analysis', 'Intermediate', 'Self-paced', 'https://www.iiba.org/business-analysis-blogs/', ['Requirements', 'Process Modeling', 'Communication'], ['Select a business problem and stakeholders', 'Document requirements and process context', 'Analyze supporting business data', 'Present a traceable recommendation']),
      ]),
      phase('Career preparation', 'Prepare to explain analysis decisions and collaborate across business teams.', [
        course('ba-career', 'Business analyst career resources', 'IIBA', 'Explore business analysis role resources, professional practice, and career development guidance.', 'Career preparation', 'Beginner', 'Self-paced', 'https://www.iiba.org/professional-development/career-centre/', ['Stakeholder Communication', 'Portfolio', 'Business Analysis'], ['Prepare a concise case study', 'Practice stakeholder scenario questions', 'Show evidence from analysis artifacts', 'Tailor a resume to analyst responsibilities']),
      ]),
    ],
  },
  'HR Manager': {
    category: 'Business & Management',
    phases: [
      phase('HR foundations', 'Understand core people operations, employee experience, and responsible HR practice.', [
        course('hr-foundations', 'Human Resource Management resources', 'CIPD', 'Explore HR and people-practice guidance across the employee lifecycle.', 'HR fundamentals', 'Beginner', 'Self-paced', 'https://www.cipd.org/en/knowledge/', ['HR Fundamentals', 'People Practice', 'Employee Lifecycle'], ['Map key stages of the employee lifecycle', 'Review fair and consistent HR practice', 'Identify confidentiality considerations', 'Summarize an HR process']),
        course('hr-recruitment', 'Recruitment and selection resources', 'CIPD', 'Learn about effective recruitment, selection, and fair hiring practices.', 'Recruitment', 'Beginner', 'Self-paced', 'https://www.cipd.org/en/knowledge/factsheets/recruitment-factsheet/', ['Recruitment', 'Interviewing', 'Fair Hiring'], ['Define role requirements', 'Create structured selection criteria', 'Plan consistent interviews', 'Review fair and inclusive hiring checks']),
      ]),
      phase('Employee relations and payroll', 'Support employees and understand people administration and payroll fundamentals.', [
        course('hr-relations', 'Employee relations resources', 'CIPD', 'Review guidance on workplace relations, policies, employee voice, and resolving concerns.', 'Employee relations', 'Intermediate', 'Self-paced', 'https://www.cipd.org/en/knowledge/factsheets/employee-relations-factsheet/', ['Employee Relations', 'Policies', 'Communication'], ['Identify an employee relations concern', 'Review relevant policies and records', 'Plan a fair conversation and escalation', 'Document actions consistently']),
        course('hr-payroll', 'Payroll learning resources', 'National Payroll Institute', 'Explore payroll learning resources and foundational payroll administration topics.', 'Payroll fundamentals', 'Beginner', 'Self-paced', 'https://payroll.ca/education', ['Payroll', 'Compensation', 'Accuracy'], ['Review payroll inputs and records', 'Understand common payroll components', 'Check a sample payroll calculation', 'Identify records and controls for review']),
      ]),
      phase('HR analytics and hiring skills', 'Use people data responsibly and strengthen structured interview practice.', [
        course('hr-analytics', 'People analytics', 'AIHR', 'Learn how people analytics supports evidence-informed workforce decisions and responsible data use.', 'HR analytics', 'Intermediate', 'Self-paced', 'https://www.aihr.com/blog/people-analytics/', ['HR Analytics', 'Data Interpretation', 'Privacy'], ['Frame a workforce question', 'Choose an appropriate people measure', 'Interpret a sample HR trend', 'Consider privacy and data limitations']),
        course('hr-interviews', 'Structured interviewing resources', 'U.S. Office of Personnel Management', 'Review guidance on structured interviews and consistent assessment of candidates.', 'Interview and hiring skills', 'Intermediate', 'Self-paced', 'https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/', ['Interviewing', 'Assessment', 'Fair Hiring'], ['Develop job-related interview questions', 'Create consistent scoring criteria', 'Practice evidence-based candidate assessment', 'Review fairness and documentation']),
      ]),
      phase('HR practice project', 'Bring recruitment, employee relations, and people data into a clear HR case.', [
        course('hr-project', 'HR practice and case resources', 'CIPD', 'Use professional HR guidance to plan a consistent, evidence-informed people practice case.', 'Applied HR practice', 'Intermediate', 'Self-paced', 'https://www.cipd.org/en/knowledge/', ['HR Practice', 'Recruitment', 'Communication'], ['Choose an HR scenario and define constraints', 'Map a fair process and responsibilities', 'Identify records and measures', 'Present a practical recommendation']),
      ]),
      phase('Career preparation', 'Prepare examples that show sound judgment, confidentiality, and employee-focused practice.', [
        course('hr-career', 'HR career development resources', 'CIPD', 'Explore professional development guidance and capabilities for people professionals.', 'Career preparation', 'Beginner', 'Self-paced', 'https://www.cipd.org/en/learning/career-development/', ['Professional Practice', 'Communication', 'HR'], ['Prepare examples of fair people practice', 'Practice structured interview responses', 'Explain responsible handling of information', 'Tailor a resume to HR responsibilities']),
      ]),
    ],
  },
};

const roleAliases = new Map([
  ['digital marketing', 'Digital Marketing Specialist'],
  ['digital marketing specialist', 'Digital Marketing Specialist'],
  ['hr', 'HR Manager'],
  ['human resources', 'HR Manager'],
  ['hr manager', 'HR Manager'],
]);

const fallbackCourseResource = (title, provider, description, category, url) => ({
  title,
  provider,
  description,
  category,
  url,
});

const fallbackLearningResources = {
  'Technology & IT': {
    phases: ['Foundations', 'Core skills', 'Professional tools', 'Applied practice', 'Career preparation'],
    rules: [
      [/sql|database/i, fallbackCourseResource('Interactive SQL lessons', 'SQLBolt', 'Practice querying relational data with interactive SQL lessons.', 'Databases', 'https://sqlbolt.com/')],
      [/python|pandas|data|statistics|machine learning|deep learning/i, fallbackCourseResource('Kaggle Learn', 'Kaggle', 'Practice data and machine-learning concepts through short interactive courses.', 'Data and machine learning', 'https://www.kaggle.com/learn')],
      [/network/i, fallbackCourseResource('Networking Basics', 'Cisco Networking Academy', 'Learn network devices, addressing, and core network communication.', 'Networking', 'https://www.netacad.com/courses/networking-basics')],
      [/security|cyber|incident|siem|risk/i, fallbackCourseResource('Introduction to Cybersecurity', 'Cisco Networking Academy', 'Study cybersecurity principles, common threats, and defensive practices.', 'Cybersecurity', 'https://www.netacad.com/courses/introduction-to-cybersecurity')],
      [/linux|cloud|devops|infrastructure/i, fallbackCourseResource('Introduction to Linux', 'Linux Foundation', 'Build command-line familiarity and understand core Linux system concepts.', 'Operating systems', 'https://training.linuxfoundation.org/training/introduction-to-linux/')],
      [/figma|user research|wirefram|prototyp|usability|accessibility/i, fallbackCourseResource('Figma learning resources', 'Figma', 'Use official guides for interface design, prototyping, and collaboration.', 'Interface design', 'https://help.figma.com/hc/en-us/categories/360002042553-Get-started')],
      [/programming|javascript|react|software|algorithm|testing/i, fallbackCourseResource('Free coding curriculum', 'freeCodeCamp', 'Build programming skills through interactive lessons and practical projects.', 'Programming', 'https://www.freecodecamp.org/learn/')],
      [/html|css|web/i, fallbackCourseResource('Learn web development', 'MDN Web Docs', 'Follow practical guides for web standards, browser technologies, and accessibility.', 'Web development', 'https://developer.mozilla.org/en-US/docs/Learn_web_development')],
    ],
    defaults: [
      fallbackCourseResource('GitHub Skills', 'GitHub', 'Practice repository collaboration and version-control workflows.', 'Professional tools', 'https://skills.github.com/'),
      fallbackCourseResource('Python tutorial', 'Python.org', 'Learn Python from the official language tutorial.', 'Programming', 'https://docs.python.org/3/tutorial/'),
    ],
  },
  'Business & Management': {
    phases: ['Business foundations', 'Core professional skills', 'Analysis and tools', 'Applied practice', 'Career preparation'],
    rules: [
      [/requirement|business analysis|stakeholder|user stor/i, fallbackCourseResource('Requirements and user stories', 'Atlassian', 'Learn to gather, document, and manage requirements with a delivery team.', 'Business analysis', 'https://www.atlassian.com/agile/product-management/requirements')],
      [/process|bpmn|workflow/i, fallbackCourseResource('BPMN process modeling', 'Camunda', 'Use BPMN documentation to describe and model business processes.', 'Process modeling', 'https://docs.camunda.org/manual/latest/reference/bpmn20/')],
      [/excel|report|data analysis|analytics|budget/i, fallbackCourseResource('Excel training', 'Microsoft Support', 'Practice spreadsheet formulas, tables, analysis, and reporting workflows.', 'Business data', 'https://support.microsoft.com/en-us/excel')],
      [/project|agile|planning|scheduling/i, fallbackCourseResource('Agile project management guide', 'Atlassian', 'Learn practical approaches to planning, tracking, and delivering team work.', 'Project management', 'https://www.atlassian.com/agile')],
      [/product|roadmap|prioritization/i, fallbackCourseResource('Product management resources', 'Atlassian', 'Explore product planning, customer needs, and prioritization resources.', 'Product management', 'https://www.atlassian.com/agile/product-management')],
      [/recruit|human resource|employee relation|hr|hiring/i, fallbackCourseResource('HR and people practice', 'CIPD', 'Explore professional guidance for recruitment and people management.', 'Human resources', 'https://www.cipd.org/en/knowledge/')],
      [/sales|crm|customer|negotiation|lead generation/i, fallbackCourseResource('Sales training courses', 'HubSpot Academy', 'Practice sales, prospecting, customer engagement, and business development.', 'Sales', 'https://academy.hubspot.com/courses/sales')],
    ],
    defaults: [
      fallbackCourseResource('Business and management courses', 'OpenLearn', 'Study business, leadership, and management topics through free courses.', 'Business foundations', 'https://www.open.edu/openlearn/money-business'),
      fallbackCourseResource('Business skills courses', 'HubSpot Academy', 'Explore free courses and lessons for business and customer engagement.', 'Business practice', 'https://academy.hubspot.com/courses'),
    ],
  },
  'Finance & Commerce': {
    phases: ['Finance foundations', 'Core finance skills', 'Tools and compliance', 'Applied reporting', 'Career preparation'],
    rules: [
      [/account|bookkeep|reconcil|financial statement/i, fallbackCourseResource('Accounting fundamentals', 'AccountingCoach', 'Study accounting basics, debits and credits, and financial statements.', 'Accounting', 'https://www.accountingcoach.com/accounting-basics/explanation')],
      [/excel|forecast|financial model|valuation|data analysis/i, fallbackCourseResource('Excel training', 'Microsoft Support', 'Practice spreadsheet formulas, analysis, and financial reporting workflows.', 'Financial analysis', 'https://support.microsoft.com/en-us/excel')],
      [/tax|gst|compliance|regulation/i, fallbackCourseResource('GST learning resources', 'Goods and Services Tax Network', 'Use official portal guidance to understand GST and compliance workflows.', 'Tax compliance', 'https://www.gst.gov.in/help/')],
      [/finance|investment|bank|credit|portfolio|market/i, fallbackCourseResource('Finance and capital markets', 'Khan Academy', 'Study financial systems, markets, and core finance concepts.', 'Finance', 'https://www.khanacademy.org/economics-finance-domain')],
    ],
    defaults: [
      fallbackCourseResource('Investment Foundations', 'CFA Institute', 'Study investment industry fundamentals and professional practice.', 'Investment', 'https://www.cfainstitute.org/en/programs/investment-foundations'),
      fallbackCourseResource('Financial literacy', 'Khan Academy', 'Practice personal finance and economic decision-making concepts.', 'Finance', 'https://www.khanacademy.org/college-careers-more/personal-finance'),
    ],
  },
  'Marketing & Media': {
    phases: ['Marketing foundations', 'Channels and content', 'Campaign tools', 'Applied campaign practice', 'Career preparation'],
    rules: [
      [/seo|keyword|search optimization/i, fallbackCourseResource('SEO Starter Guide', 'Google Search Central', 'Follow Google guidance for useful, discoverable search content.', 'SEO', 'https://developers.google.com/search/docs/fundamentals/seo-starter-guide')],
      [/social media|community/i, fallbackCourseResource('Social media marketing', 'HubSpot Academy', 'Learn social media strategy, content planning, publishing, and measurement.', 'Social media', 'https://academy.hubspot.com/courses/social-media')],
      [/content|writing|copywrit|brand|public relation/i, fallbackCourseResource('Content Marketing Certification', 'HubSpot Academy', 'Learn content strategy, creation, promotion, and performance measurement.', 'Content marketing', 'https://academy.hubspot.com/courses/content-marketing')],
      [/digital marketing|campaign|advertis|paid|analytics|marketing/i, fallbackCourseResource('Digital marketing courses', 'HubSpot Academy', 'Study digital marketing fundamentals, channels, campaigns, and measurement.', 'Digital marketing', 'https://academy.hubspot.com/courses/digital-marketing')],
    ],
    defaults: [
      fallbackCourseResource('Google Skillshop', 'Google', 'Train on Google tools used in digital marketing and campaign measurement.', 'Campaign measurement', 'https://skillshop.withgoogle.com/'),
      fallbackCourseResource('Design School', 'Canva', 'Practice visual communication and digital content design.', 'Creative practice', 'https://www.canva.com/designschool/'),
    ],
  },
  'Design & Creative': {
    phases: ['Design foundations', 'Research and concepts', 'Design tools', 'Portfolio practice', 'Career preparation'],
    rules: [
      [/user research|usability|interaction design|ux/i, fallbackCourseResource('UX Research Methods', 'Interaction Design Foundation', 'Study methods for understanding user needs and evaluating design decisions.', 'User experience', 'https://www.interaction-design.org/courses/user-research-methods-and-best-practices')],
      [/figma|wirefram|prototyp|ui\/ux|product design/i, fallbackCourseResource('Figma learning resources', 'Figma', 'Learn interface design, prototyping, and collaborative design workflows.', 'Interface design', 'https://help.figma.com/hc/en-us/categories/360002042553-Get-started')],
      [/graphic|typography|layout|visual|branding|creative direction/i, fallbackCourseResource('Design School', 'Canva', 'Practice visual design, typography, layout, and communication.', 'Graphic design', 'https://www.canva.com/designschool/')],
      [/video|animat|photograph|adobe|illustrat|editing/i, fallbackCourseResource('Creative Cloud tutorials', 'Adobe', 'Use official tutorials for creative tools and production workflows.', 'Creative tools', 'https://creativecloud.adobe.com/learn')],
    ],
    defaults: [
      fallbackCourseResource('Design systems', 'Material Design', 'Study visual foundations and reusable interface patterns.', 'Design systems', 'https://m3.material.io/'),
      fallbackCourseResource('Figma resource library', 'Figma', 'Explore practical guides and resources for digital product design.', 'Digital design', 'https://www.figma.com/resource-library/'),
    ],
  },
  Engineering: {
    phases: ['Engineering foundations', 'Technical principles', 'Design and tools', 'Applied engineering practice', 'Career preparation'],
    rules: [
      [/cad|autocad|solidworks|mechanical design|engineering design/i, fallbackCourseResource('Autodesk engineering learning', 'Autodesk', 'Explore official learning materials for computer-aided engineering and design.', 'CAD and engineering design', 'https://www.autodesk.com/learn')],
      [/manufactur|production|quality|materials/i, fallbackCourseResource('Design and manufacturing', 'MIT OpenCourseWare', 'Study open course materials on engineering design and manufacturing.', 'Manufacturing', 'https://ocw.mit.edu/search/?d=Engineering')],
      [/electrical|circuit|electronics|power|embedded/i, fallbackCourseResource('Engineering learning resources', 'IEEE TryEngineering', 'Explore engineering activities and technical learning resources.', 'Electrical and electronics engineering', 'https://tryengineering.org/teachers/')],
      [/civil|structural|construction|building/i, fallbackCourseResource('Civil engineering learning resources', 'MIT OpenCourseWare', 'Explore open engineering course materials relevant to design and construction.', 'Civil engineering', 'https://ocw.mit.edu/search/?d=Engineering')],
    ],
    defaults: [
      fallbackCourseResource('Engineering career resources', 'ASME', 'Explore engineering design and professional development resources.', 'Engineering practice', 'https://www.asme.org/topics-resources/content/design-engineering'),
      fallbackCourseResource('NASA learning resources', 'NASA', 'Explore educational materials connected to science and engineering.', 'Engineering applications', 'https://www.nasa.gov/learning-resources/'),
    ],
  },
  'Science & Research': {
    phases: ['Scientific foundations', 'Research methods', 'Data and documentation', 'Applied research practice', 'Career preparation'],
    rules: [
      [/research method|literature|scientific writing|publication/i, fallbackCourseResource('Writing in the Sciences', 'Stanford University / Coursera', 'Practice clear scientific writing using examples and structured exercises.', 'Scientific communication', 'https://www.coursera.org/learn/sciwrite')],
      [/laboratory|biotech|molecular|clinical|sample|experiment/i, fallbackCourseResource('Science and technology courses', 'OpenLearn', 'Explore free learning materials in science and applied technology.', 'Science', 'https://www.open.edu/openlearn/science-maths-technology')],
      [/data|statistics|excel|analysis/i, fallbackCourseResource('Kaggle Learn', 'Kaggle', 'Practice data analysis with short, hands-on learning activities.', 'Research data', 'https://www.kaggle.com/learn')],
    ],
    defaults: [
      fallbackCourseResource('Open Science Framework guides', 'Center for Open Science', 'Learn to organize research materials, collaborate, and share research outputs.', 'Research practice', 'https://help.osf.io/'),
      fallbackCourseResource('PubMed user guide', 'U.S. National Library of Medicine', 'Learn to search biomedical and life-science research literature.', 'Literature research', 'https://pubmed.ncbi.nlm.nih.gov/help/'),
    ],
  },
  Education: {
    phases: ['Teaching foundations', 'Learning design', 'Assessment and tools', 'Applied teaching practice', 'Career preparation'],
    rules: [
      [/lesson plan|curriculum|instruction|teacher/i, fallbackCourseResource('Lesson planning resources', 'British Council TeachingEnglish', 'Use teaching resources to plan clear learning activities and classroom instruction.', 'Lesson planning', 'https://www.teachingenglish.org.uk/professional-development/teachers/planning-lessons')],
      [/classroom|student support|communication/i, fallbackCourseResource('Classroom management resources', 'Edutopia', 'Explore educator resources on classroom routines and supportive learning environments.', 'Classroom management', 'https://www.edutopia.org/topic/classroom-management')],
      [/assessment|feedback|learning outcomes/i, fallbackCourseResource('Teacher feedback guidance', 'Education Endowment Foundation', 'Review evidence-informed approaches to teacher feedback and pupil learning.', 'Assessment', 'https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/teacher-feedback-to-improve-pupil-learning')],
      [/educational technology|digital learning|technology/i, fallbackCourseResource('Teacher Center', 'Google for Education', 'Learn how digital tools can support classroom instruction and collaboration.', 'Educational technology', 'https://edu.google.com/intl/ALL_us/teacher-center/')],
    ],
    defaults: [
      fallbackCourseResource('Teaching resources', 'British Council TeachingEnglish', 'Explore classroom activities and teacher professional development resources.', 'Teaching practice', 'https://www.teachingenglish.org.uk/teaching-resources'),
      fallbackCourseResource('UNESCO teacher resources', 'UNESCO', 'Explore education and teacher development resources.', 'Education', 'https://www.unesco.org/en/teachers'),
    ],
  },
  Healthcare: {
    phases: ['Healthcare foundations', 'Quality and evidence', 'Tools and documentation', 'Applied healthcare practice', 'Career preparation'],
    rules: [
      [/clinical research|medical research|research associate/i, fallbackCourseResource('Clinical research training', 'National Institutes of Health', 'Explore training resources for clinical research professionals and investigators.', 'Clinical research', 'https://ocreco.od.nih.gov/courses.html')],
      [/patient safety|clinical|pharmac|medical|healthcare/i, fallbackCourseResource('Patient safety primers', 'AHRQ', 'Study evidence-informed learning resources on healthcare quality and patient safety.', 'Patient safety', 'https://psnet.ahrq.gov/primers')],
      [/data|analytics|administrator|operations/i, fallbackCourseResource('Healthcare courses', 'Coursera', 'Browse learning resources in healthcare, public health, and health informatics.', 'Healthcare management', 'https://www.coursera.org/browse/health')],
    ],
    defaults: [
      fallbackCourseResource('CDC TRAIN', 'Centers for Disease Control and Prevention', 'Find learning resources and courses related to public health practice.', 'Public health', 'https://www.train.org/cdctrain/'),
      fallbackCourseResource('Healthcare topics', 'MedlinePlus', 'Use health topic guides from the U.S. National Library of Medicine.', 'Healthcare knowledge', 'https://medlineplus.gov/healthtopics.html'),
    ],
  },
  Other: {
    phases: ['Career foundations', 'Transferable skills', 'Tools and workflows', 'Applied practice', 'Career preparation'],
    rules: [
      [/communication|writing|presentation/i, fallbackCourseResource('Communication skills courses', 'OpenLearn', 'Explore free learning resources for communication and professional development.', 'Communication', 'https://www.open.edu/openlearn/')],
      [/project|planning|leadership/i, fallbackCourseResource('Agile project management guide', 'Atlassian', 'Learn practical approaches to planning work and collaborating with a team.', 'Project management', 'https://www.atlassian.com/agile')],
      [/excel|data|analysis/i, fallbackCourseResource('Excel training', 'Microsoft Support', 'Practice spreadsheet tools for organizing information and working with data.', 'Digital tools', 'https://support.microsoft.com/en-us/excel')],
    ],
    defaults: [
      fallbackCourseResource('Skills Matcher', 'CareerOneStop', 'Explore skills and occupations using U.S. Department of Labor career resources.', 'Career exploration', 'https://www.careeronestop.org/Toolkit/Skills/skills-matcher.aspx'),
      fallbackCourseResource('OpenLearn courses', 'OpenLearn', 'Explore self-paced free learning resources across a range of subjects.', 'Professional development', 'https://www.open.edu/openlearn/'),
      fallbackCourseResource('Personal development courses', 'Coursera', 'Browse courses on transferable professional and personal development skills.', 'Professional development', 'https://www.coursera.org/browse/personal-development'),
    ],
  },
};

const normalizeRole = (role) => {
  const value = String(role || '').trim().slice(0, 100);
  const alias = roleAliases.get(value.toLocaleLowerCase());
  if (alias) return alias;
  return Object.keys(roleRoadmaps).find((configuredRole) => configuredRole.toLocaleLowerCase() === value.toLocaleLowerCase()) || value;
};

const createRoleSpecificFallback = (selectedRole, profile) => {
  const catalog = fallbackLearningResources[profile.category] || fallbackLearningResources.Other;
  const roleSkills = profile.requiredSkills.length ? profile.requiredSkills : ['Communication', 'Research', 'Planning'];
  const matchedResources = roleSkills.flatMap((skill) => {
    const match = catalog.rules.find(([pattern]) => pattern.test(skill));
    return match ? [{ ...match[1], skill }] : [];
  });
  const remainingResources = [
    ...catalog.rules.map(([, item]) => ({ ...item })),
    ...catalog.defaults.map((item) => ({ ...item })),
  ];
  const uniqueResources = new Map();
  for (const item of [...matchedResources, ...remainingResources]) {
    if (!uniqueResources.has(item.url)) uniqueResources.set(item.url, item);
  }

  const phases = catalog.phases.map((title, phaseIndex) => ({
    id: `${slug(selectedRole || 'career')}-phase-${phaseIndex + 1}`,
    title,
    description: `Develop ${selectedRole} capabilities through ${title.toLocaleLowerCase()}.`,
    courses: [],
  }));

  [...uniqueResources.values()].slice(0, phases.length).forEach((item, index) => {
    const skill = item.skill || roleSkills[index % roleSkills.length];
    const courseId = `${slug(selectedRole || 'career')}-${slug(skill)}-${index + 1}`;
    const lessonTitles = [
      `Review ${skill} concepts relevant to ${selectedRole}`,
      `Study ${skill} using ${item.provider}'s learning material`,
      `Apply ${skill} to a practical ${selectedRole} scenario`,
      `Document your learning and identify a next step for ${skill}`,
    ];

    phases[index].courses.push({
      id: courseId,
      title: item.title,
      provider: item.provider,
      description: item.description,
      category: item.category,
      level: index < 2 ? 'Beginner' : 'Intermediate',
      duration: 'Self-paced',
      url: item.url,
      lessons: lessonTitles.map((title, lessonIndex) => ({
        id: `${courseId}-lesson-${lessonIndex + 1}`,
        title,
      })),
      skills: [skill],
      phase: phases[index].title,
    });
  });

  return {
    id: `career-roadmap-${slug(selectedRole || 'career')}`,
    careerRole: selectedRole,
    selectedRole,
    category: profile.category,
    duration: 'Self-paced',
    skills: roleSkills,
    goal: `Build foundational knowledge and practical evidence for a ${selectedRole || 'career'} career.`,
    phases,
  };
};

export function getCareerRoadmap(role) {
  const selectedRole = normalizeRole(role);
  const configured = roleRoadmaps[selectedRole];
  if (configured) {
    const skills = getRoleSkills(selectedRole).requiredSkills;
    const phases = configured.phases.map((configuredPhase, phaseIndex) => ({
      id: `${slug(selectedRole)}-phase-${phaseIndex + 1}`,
      title: configuredPhase.title,
      description: configuredPhase.description,
      courses: configuredPhase.courses.map((configuredCourse) => ({
        ...configuredCourse,
        phase: configuredPhase.title,
        skills: [...configuredCourse.skills],
        lessons: configuredCourse.lessons.map((lesson) => ({ ...lesson })),
      })),
    }));

    return {
      id: `career-roadmap-${slug(selectedRole)}`,
      careerRole: selectedRole,
      selectedRole,
      category: configured.category,
      duration: 'Self-paced',
      skills,
      goal: `Build practical knowledge and evidence for a ${selectedRole} career.`,
      phases,
    };
  }

  const profile = getRoleSkills(selectedRole);
  return createRoleSpecificFallback(selectedRole, profile);
}

export function summarizeCareerRoadmap(roadmap, savedCourses = {}) {
  const phases = roadmap.phases.map((phaseItem) => {
    const courses = phaseItem.courses.map((courseItem) => {
      const saved = savedCourses[courseItem.id] || {};
      const completedLessonIds = new Set(Array.isArray(saved.completedLessonIds) ? saved.completedLessonIds : []);
      const lessons = courseItem.lessons.map((lesson) => ({
        ...lesson,
        completed: completedLessonIds.has(lesson.id),
      }));
      const completedLessons = lessons.filter((lesson) => lesson.completed).length;
      const totalLessons = lessons.length;
      const progress = totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0;
      const status = completedLessons === totalLessons && totalLessons > 0
        ? 'Completed'
        : saved.startedAt || completedLessons > 0
          ? 'In Progress'
          : 'Not Started';

      return {
        ...courseItem,
        lessons,
        completedLessons,
        totalLessons,
        progress,
        status,
        startedAt: saved.startedAt || null,
        completedAt: status === 'Completed' ? saved.completedAt || null : null,
      };
    });
    const completedLessons = courses.reduce((sum, courseItem) => sum + courseItem.completedLessons, 0);
    const totalLessons = courses.reduce((sum, courseItem) => sum + courseItem.totalLessons, 0);
    const progress = totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0;
    const status = progress === 100 && totalLessons > 0
      ? 'Completed'
      : courses.some((courseItem) => courseItem.status !== 'Not Started')
        ? 'In Progress'
        : 'Not Started';

    return { ...phaseItem, courses, completedLessons, totalLessons, progress, status };
  });
  const completedLessons = phases.reduce((sum, phaseItem) => sum + phaseItem.completedLessons, 0);
  const totalLessons = phases.reduce((sum, phaseItem) => sum + phaseItem.totalLessons, 0);
  const progress = totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0;
  const courses = phases.flatMap((phaseItem) => phaseItem.courses);
  const status = progress === 100 && totalLessons > 0
    ? 'Completed'
    : courses.some((courseItem) => courseItem.status !== 'Not Started')
      ? 'In Progress'
      : 'Not Started';

  return { ...roadmap, phases, completedLessons, totalLessons, progress, status };
}
