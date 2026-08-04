import mongoose from 'mongoose';

const SkillSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  spiritCost: {
    type: Number,
    default: 10
  },
  stoneCosts: {
    blue:  { type: Number, default: 0 },
    red:   { type: Number, default: 0 },
    gold:  { type: Number, default: 0 },
  },
  maxLevel: {
    type: Number,
    default: 5
  },
  levelEffects: {
    type: [String],
    default: []
  },
  levelReqs: {
    type: [Number],
    default: []
  },
  prerequisiteId: {
    type: String,
    default: null
  },
  prerequisiteLevel: {
    type: Number,
    default: null
  },
  tier: {
    type: Number,
    default: 1
  },
  icon: {
    type: String,
    default: '✨'
  }
}, {
  timestamps: true
});

export default mongoose.models.Skill || mongoose.model('Skill', SkillSchema);
