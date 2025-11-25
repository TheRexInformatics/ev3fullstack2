const mongoose = require('mongoose');

const MatchSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  killer: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Killer' 
  },
  survivors: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Survivor' 
  }],
  map: { 
    type: String, 
    required: true 
  },
  result: { 
    type: String, 
    required: true,
    enum: ['win', 'loss', 'pending'],
    default: 'pending'
  },
  duration: { 
    type: Number, 
    min: 0 
  },
  points: { 
    type: Number, 
    default: 0 
  },
  notes: { 
    type: String 
  }
}, { 
  timestamps: true 
});

module.exports = mongoose.model('Match', MatchSchema);