import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    company: { type: String, required: true },
    salary: { type: String, default: '' },
    requiredSkills: { type: [String], default: [] },
    experience: { type: String, default: '' },
    description: { type: String, default: '' },
    location: { type: String, default: 'Remote' },
    type: { type: String, default: 'Full-time' },
    applyUrl: { type: String, default: '' },
    companyLogo: { type: String, default: '' }
  },
  { timestamps: true }
);

const Job = mongoose.model('Job', jobSchema);

export default Job;
