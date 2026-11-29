import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    originalFileName: { type: String, required: true },
    filePath: { type: String, required: true },
    uploadDate: { type: Date, default: Date.now },
    resumeText: { type: String, default: '' },
    parsedData: {
      type: {
        name: { type: String, default: '' },
        email: { type: String, default: '' },
        phone: { type: String, default: '' },
        skills: { type: [String], default: [] },
        education: { type: [String], default: [] },
        experience: { type: [String], default: [] },
        projects: { type: [String], default: [] },
        certifications: { type: [String], default: [] }
      },
      default: {}
    },
    atsResult: {
      type: Object,
      default: null
    }
  },
  { timestamps: true }
);

const Resume = mongoose.model('Resume', resumeSchema);

export default Resume;
