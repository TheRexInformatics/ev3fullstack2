const mongoose = require('mongoose');

const KillerSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    unique: true
  },
  realm: { 
    type: String, 
    required: true 
  },
  power: { 
    type: String, 
    required: true 
  },
  speed: { 
    type: Number, 
    required: true,
    min: 4.0,
    max: 4.6
  },
  terrorRadius: { 
    type: Number, 
    required: true,
    min: 0,
    max: 50
  },
  height: { 
    type: String, 
    required: true,
    enum: ['Short', 'Average', 'Tall'],
    default: 'Average'
  },
  difficulty: { 
    type: String, 
    required: true,
    enum: ['Easy', 'Moderate', 'Hard']
  },
  image: { 
    type: String, 
    default: '/images/default-killer.jpg'
  },
  description: { 
    type: String, 
    default: ''
  }
}, { 
  timestamps: true 
});

module.exports = mongoose.model('Killer', KillerSchema);