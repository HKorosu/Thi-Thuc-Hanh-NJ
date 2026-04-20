const mongoose = require('mongoose');

const treeSchema = new mongoose.Schema({
  treename: {
    type: String,
    required: [true, 'Tree name is required.']
  },
  description: {
    type: String,
    required: [true, 'Description is required.']
  },
  image: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { collection: 'TreeCollection' });

module.exports = mongoose.model('Tree', treeSchema);
