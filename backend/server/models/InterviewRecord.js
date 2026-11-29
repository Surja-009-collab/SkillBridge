import mongoose from 'mongoose';

const interviewRecordSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['saved', 'practice'], required: true },
  questionId: { type: String, default: '' },
  question: { type: String, required: true },
  category: { type: String, default: '' },
  jobRole: { type: String, default: '' },
  difficulty: { type: String, default: 'Medium' },
  expectedAnswer: { type: String, default: '' },
  userAnswer: { type: String, default: '' },
  attemptId: { type: String, default: '' },
  practiceStatus: { type: String, enum: ['practiced'], default: undefined },
  result: { type: String, default: '' },
  score: { type: Number, default: null },
  improvement: { type: Object, default: null },
  metadata: { type: Object, default: {} }
}, { timestamps: true });

interviewRecordSchema.index({ userId: 1, type: 1, question: 1 }, { unique: true, partialFilterExpression: { type: 'saved' } });
interviewRecordSchema.index({ userId: 1, type: 1, attemptId: 1 }, { unique: true, partialFilterExpression: { type: 'practice', attemptId: { $type: 'string' } } });

const InterviewRecord = mongoose.model('InterviewRecord', interviewRecordSchema);

export default InterviewRecord;
