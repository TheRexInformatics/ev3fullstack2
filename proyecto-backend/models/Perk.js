const mongoose = require('mongoose');

const PerkSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    unique: true
  },
  description: { 
    type: String, 
    required: true 
  },
  type: { 
    type: String, 
    required: true,
    enum: ['Killer', 'Survivor', 'Universal']
  },
  character: { 
    type: String, 
    default: 'Universal'
  },
  tier: { 
    type: String, 
    enum: ['Common', 'Uncommon', 'Rare', 'Very Rare', 'Ultra Rare'],
    default: 'Common'
  },
  image: { 
    type: String, 
    default: '/images/default-perk.jpg'
  },
  cooldown: { 
    type: Number, 
    default: 0 
  },
  effect: { 
    type: String, 
    default: '' 
  }
}, { 
  timestamps: true 
});

module.exports = mongoose.model('Perk', PerkSchema);