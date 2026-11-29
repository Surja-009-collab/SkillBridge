import InterviewRecord from '../models/InterviewRecord.js';

export const saveQuestion = async (req, res, next) => {
  try {
    const { question, category, jobRole, difficulty, expectedAnswer, metadata = {} } = req.body;
    if (!question) return res.status(400).json({ success: false, message: 'question is required' });

    const record = await InterviewRecord.create({ userId: req.user.id, type: 'saved', question, category, jobRole, difficulty, expectedAnswer, metadata });
    return res.status(201).json({ success: true, record });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ success: false, message: 'Question is already saved' });
    next(error);
  }
};

export const removeSavedQuestion = async (req, res, next) => {
  try {
    const id = req.params.id;
    const record = await InterviewRecord.findOneAndDelete({ _id: id, userId: req.user.id, type: 'saved' });
    if (!record) return res.status(404).json({ success: false, message: 'Saved question not found' });
    return res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
};

export const getSavedQuestions = async (req, res, next) => {
  try {
    const records = await InterviewRecord.find({ userId: req.user.id, type: 'saved' }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, records });
  } catch (error) {
    next(error);
  }
};

export const recordPractice = async (req, res, next) => {
  try {
    const { questionId = '', attemptId, question, category, jobRole, difficulty, expectedAnswer, userAnswer = '', result, score, improvement = null, practiceStatus = 'practiced', metadata = {} } = req.body;
    if (!question) return res.status(400).json({ success: false, message: 'question is required' });
    if (!attemptId) return res.status(400).json({ success: false, message: 'attemptId is required' });

    const record = await InterviewRecord.create({
      userId: req.user.id,
      type: 'practice',
      questionId,
      question,
      category,
      jobRole,
      difficulty,
      expectedAnswer,
      userAnswer,
      attemptId,
      practiceStatus,
      result,
      score,
      improvement,
      metadata
    });

    return res.status(201).json({ success: true, record });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ success: false, message: 'This practice attempt was already recorded' });
    next(error);
  }
};

export const getPracticeHistory = async (req, res, next) => {
  try {
    const records = await InterviewRecord.find({ userId: req.user.id, type: 'practice' }).sort({ createdAt: -1 });
    const counts = records.reduce((result, record) => {
      const key = `${record.questionId || record.question}|${record.category || ''}`;
      result[key] = (result[key] || 0) + 1;
      return result;
    }, {});
    return res.status(200).json({ success: true, records: records.map((record) => ({ ...record.toObject(), attempts: counts[`${record.questionId || record.question}|${record.category || ''}`] })) });
  } catch (error) {
    next(error);
  }
};

export const getInterviewDashboard = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const practicedQuestions = await InterviewRecord.distinct('questionId', { userId, type: 'practice', questionId: { $ne: '' } });
    const totalPracticed = await InterviewRecord.countDocuments({ userId, type: 'practice' });
    const uniquePracticed = await InterviewRecord.aggregate([
      { $match: { userId, type: 'practice' } },
      { $group: { _id: { questionId: '$questionId', question: '$question', category: '$category' } } },
      { $count: 'total' }
    ]);
    const savedCount = await InterviewRecord.countDocuments({ userId, type: 'saved' });
    const completed = await InterviewRecord.countDocuments({ userId, type: 'practice', score: { $ne: null } });
    const avgScoreAgg = await InterviewRecord.aggregate([
      { $match: { userId: userId, type: 'practice', score: { $ne: null } } },
      { $group: { _id: null, avg: { $avg: '$score' } } }
    ]);
    const avgScore = avgScoreAgg[0]?.avg ?? 0;

    // progress by category
    const byCategory = await InterviewRecord.aggregate([
      { $match: { userId: userId, type: 'practice' } },
      { $group: { _id: '$category', count: { $sum: 1 }, avgScore: { $avg: '$score' } } }
    ]);

    // weak topics: categories with avgScore < 6
    const weak = byCategory.filter((b) => (b.avgScore || 0) < 6).map((b) => ({ category: b._id, avgScore: b.avgScore || 0, count: b.count }));

    // recent practiced
    const recent = await InterviewRecord.find({ userId, type: 'practice' }).sort({ createdAt: -1 }).limit(5);

    return res.status(200).json({ success: true, data: { totalPracticed, uniquePracticed: uniquePracticed[0]?.total || practicedQuestions.length, savedCount, completed, avgScore, byCategory, weak, recent } });
  } catch (error) {
    next(error);
  }
};

export const getInterviewStats = async (req, res, next) => {
  try {
    const [savedQuestions, practicedQuestions] = await Promise.all([
      InterviewRecord.countDocuments({ userId: req.user.id, type: 'saved' }),
      InterviewRecord.aggregate([
        { $match: { userId: req.user.id, type: 'practice' } },
        { $group: { _id: { questionId: '$questionId', question: '$question', category: '$category' } } },
        { $count: 'total' }
      ])
    ]);
    return res.status(200).json({ success: true, data: { savedQuestions, practicedQuestions: practicedQuestions[0]?.total || 0 } });
  } catch (error) {
    next(error);
  }
};
