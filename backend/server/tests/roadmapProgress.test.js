import assert from 'node:assert/strict';
import test from 'node:test';

import { careerRoleNames } from '../../../shared/careerRoles.mjs';
import { getCareerRoadmap, summarizeCareerRoadmap } from '../../../shared/careerRoadmaps.mjs';

test('career roadmaps provide relevant phases and real external resources for different fields', () => {
  const analyst = getCareerRoadmap('Data Analyst');
  const teacher = getCareerRoadmap('Teacher');
  const accountant = getCareerRoadmap('Accountant');
  const customRole = getCareerRoadmap('Sustainable Agriculture Specialist');

  assert.equal(analyst.category, 'Technology & IT');
  assert.equal(teacher.category, 'Education');
  assert.equal(accountant.category, 'Finance & Commerce');
  assert.equal(customRole.category, 'Other');
  assert.notEqual(analyst.phases[0].courses[0].url, teacher.phases[0].courses[0].url);

  for (const roadmap of [analyst, teacher, accountant, customRole]) {
    assert.equal(roadmap.phases.length, 5);
    for (const phase of roadmap.phases) {
      for (const course of phase.courses) {
        assert.match(course.url, /^https:\/\//);
        assert.equal(course.lessons.length, 4);
        assert.ok(course.provider);
        assert.ok(course.skills.length > 0);
      }
    }
  }
});

test('each required career receives its own role-specific phases, courses, lessons, skills, and resources', () => {
  const roleCategories = [
    ['Frontend Developer', 'Technology & IT', ['HTML', 'JavaScript', 'React']],
    ['Data Analyst', 'Technology & IT', ['Excel', 'Statistics', 'SQL', 'Pandas', 'Power BI']],
    ['Cybersecurity Analyst', 'Technology & IT', ['Networking Basics', 'Introduction to Cybersecurity', 'SOC Level 1']],
    ['UI/UX Designer', 'Design & Creative', ['Google UX Design Certificate', 'Wireframing and prototyping', 'Design systems resources']],
    ['Digital Marketing Specialist', 'Marketing & Media', ['SEO Starter Guide', 'Google Ads training', 'Content Marketing Certification']],
    ['Accountant', 'Finance & Commerce', ['Accounting Fundamentals', 'Tally Education resources', 'GST learning resources']],
    ['Teacher', 'Education', ['Lesson planning resources', 'Assessment resources', 'Google for Education Learning Center']],
    ['Mechanical Engineer', 'Engineering', ['Engineering drawing resources', 'SOLIDWORKS tutorials', 'Manufacturing processes']],
    ['Business Analyst', 'Business & Management', ['Requirements and user stories', 'SQLBolt: Learn SQL', 'BPMN and process modeling']],
    ['HR Manager', 'Business & Management', ['Recruitment and selection resources', 'Payroll learning resources', 'People analytics']],
  ];
  const allCourseIds = new Set();

  for (const [role, category, expectedCourses] of roleCategories) {
    const roadmap = getCareerRoadmap(role);
    const courses = roadmap.phases.flatMap((item) => item.courses);
    const titles = courses.map((item) => item.title);

    assert.equal(roadmap.careerRole, role);
    assert.equal(roadmap.category, category, role);
    assert.ok(roadmap.phases.length >= 5);
    assert.ok(courses.length >= 5);
    assert.ok(expectedCourses.every((title) => titles.some((actual) => actual.includes(title))), role);
    assert.ok(courses.every((item) => item.phase && item.description && item.skills.length && item.lessons.length), role);
    assert.ok(courses.every((item) => item.url.startsWith('https://')), role);
    for (const item of courses) {
      assert.ok(!allCourseIds.has(item.id), `duplicate course id ${item.id}`);
      allCourseIds.add(item.id);
    }
  }
});

test('every selectable career role receives multiple relevant courses and a role-specific curriculum', () => {
  const fingerprints = new Set();
  const courseIds = new Set();

  for (const role of careerRoleNames) {
    const roadmap = getCareerRoadmap(role);
    const courses = roadmap.phases.flatMap((item) => item.courses);

    assert.equal(roadmap.careerRole, role);
    assert.ok(courses.length >= 5, `${role} needs multiple learning resources`);
    assert.ok(courses.every((item) => item.skills.length > 0 && item.lessons.length > 0), role);
    assert.ok(new Set(courses.map((item) => item.url)).size >= 3, `${role} should not reuse one generic resource`);
    for (const item of courses) {
      assert.ok(!courseIds.has(item.id), `duplicate course id ${item.id}`);
      courseIds.add(item.id);
    }

    fingerprints.add(JSON.stringify({
      category: roadmap.category,
      phases: roadmap.phases.map((item) => item.title),
      courses: courses.map((item) => [item.title, item.url, item.skills, item.lessons.map((lesson) => lesson.title)]),
    }));
  }

  assert.equal(fingerprints.size, careerRoleNames.length);
});

test('digital marketing and HR aliases resolve to their dedicated career roadmaps', () => {
  assert.equal(getCareerRoadmap('Digital Marketing').careerRole, 'Digital Marketing Specialist');
  assert.equal(getCareerRoadmap('HR').careerRole, 'HR Manager');
  assert.notDeepEqual(getCareerRoadmap('HR').phases, getCareerRoadmap('Business Analyst').phases);
});

test('course, phase, and overall progress are calculated from completed lesson counts', () => {
  const roadmap = getCareerRoadmap('Data Analyst');
  const firstCourse = roadmap.phases[0].courses[0];
  const secondCourse = roadmap.phases[1].courses[0];
  const progress = summarizeCareerRoadmap(roadmap, {
    [firstCourse.id]: {
      startedAt: '2026-01-01T00:00:00.000Z',
      completedLessonIds: [firstCourse.lessons[0].id],
    },
    [secondCourse.id]: {
      startedAt: '2026-01-01T00:00:00.000Z',
      completedLessonIds: secondCourse.lessons.slice(0, 2).map((lesson) => lesson.id),
    },
  });

  assert.equal(progress.phases[0].courses[0].progress, 25);
  assert.equal(progress.phases[0].progress, 13);
  assert.equal(progress.phases[1].progress, 17);
  assert.equal(progress.progress, 9);
  assert.equal(progress.completedLessons, 3);
  assert.equal(progress.totalLessons, 32);
  assert.equal(progress.status, 'In Progress');
});

test('overall percentage is weighted by lesson count instead of averaging course percentages', () => {
  const roadmap = getCareerRoadmap('Data Analyst');
  const courses = roadmap.phases.flatMap((phase) => phase.courses);
  courses[0].lessons = courses[0].lessons.slice(0, 2);
  courses[1].lessons = Array.from({ length: 6 }, (_, index) => ({ id: `long-course-lesson-${index + 1}`, title: `Lesson ${index + 1}` }));
  courses[2].lessons = courses[2].lessons.slice(0, 4);
  roadmap.phases = [{ ...roadmap.phases[0], courses: courses.slice(0, 3) }];

  const progress = summarizeCareerRoadmap(roadmap, {
    [courses[0].id]: { completedLessonIds: courses[0].lessons.map((lesson) => lesson.id) },
    [courses[1].id]: { completedLessonIds: courses[1].lessons.slice(0, 3).map((lesson) => lesson.id) },
  });

  assert.equal(progress.totalLessons, 12);
  assert.equal(progress.completedLessons, 5);
  assert.equal(progress.progress, 42);
});

test('all lesson checkpoints complete courses, phases, and the full roadmap', () => {
  const roadmap = getCareerRoadmap('Teacher');
  const savedCourses = Object.fromEntries(roadmap.phases
    .flatMap((phase) => phase.courses)
    .map((course) => [course.id, {
      startedAt: '2026-01-01T00:00:00.000Z',
      completedAt: '2026-01-02T00:00:00.000Z',
      completedLessonIds: course.lessons.map((lesson) => lesson.id),
    }]));
  const progress = summarizeCareerRoadmap(roadmap, savedCourses);

  assert.equal(progress.progress, 100);
  assert.equal(progress.status, 'Completed');
  assert.ok(progress.phases.every((phase) => phase.status === 'Completed' && phase.progress === 100));
  assert.ok(progress.phases.flatMap((phase) => phase.courses).every((course) => course.status === 'Completed'));
});

test('separate careers have independent course IDs and completion progress', () => {
  const analyst = getCareerRoadmap('Data Analyst');
  const designer = getCareerRoadmap('UI/UX Designer');
  const analystCourse = analyst.phases[0].courses[0];
  const designerCourse = designer.phases[0].courses[0];
  const analystProgress = summarizeCareerRoadmap(analyst, {
    [analystCourse.id]: { completedLessonIds: analystCourse.lessons.slice(0, 2).map((lesson) => lesson.id) },
  });
  const designerProgress = summarizeCareerRoadmap(designer, {});

  assert.notEqual(analystCourse.id, designerCourse.id);
  assert.equal(analystProgress.progress, 6);
  assert.equal(designerProgress.progress, 0);
  assert.ok(analystProgress.phases[0].courses[0].lessons[0].id.startsWith('data-'));
  assert.ok(designerProgress.phases[0].courses[0].lessons[0].id.startsWith('ux-'));
});

test('unstarted roadmap begins at zero with Not Started status', () => {
  const progress = summarizeCareerRoadmap(getCareerRoadmap('Mechanical Engineer'));

  assert.equal(progress.progress, 0);
  assert.equal(progress.status, 'Not Started');
  assert.equal(progress.completedLessons, 0);
});
