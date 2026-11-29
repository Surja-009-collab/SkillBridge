import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
    jobTitle: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, default: 'Remote' },
    salary: { type: String, default: '' },
    type: { type: String, default: '' },
    experience: { type: String, default: '' },
    applyUrl: { type: String, default: '' },
    message: { type: String, default: '' },
    status: { type: String, enum: ['submitted', 'reviewing', 'closed'], default: 'submitted' },
    source: { type: String, default: 'skillbridge' }
  },
  { timestamps: true }
);

const Application = mongoose.model('Application', applicationSchema);

export default Application;
