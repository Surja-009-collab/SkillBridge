import mongoose from 'mongoose';

const roadmapSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  data: { type: Object, default: {} }
}, { timestamps: true });

const Roadmap = mongoose.model('Roadmap', roadmapSchema);

export default Roadmap;
