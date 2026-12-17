import mongoose from 'mongoose';

// Sub-schema for individual red flag issues
const redFlagSchema = new mongoose.Schema({
  category: { 
    type: String, 
    required: true // e.g., "Data Privacy", "Billing & Auto-Renewal", "User Rights"
  },
  severity: { 
    type: String, 
    enum: ['HIGH', 'MEDIUM', 'LOW'], // Ensures only these 3 values can be saved
    required: true 
  },
  description: { 
    type: String, 
    required: true // Clear explanation of the detected risk
  },
  quote: {
    type: String,
    default: '' // Verbatim clause excerpt from policy
  }
});

// Nutrition Label feature schema
const nutritionLabelSchema = new mongoose.Schema({
  aiTraining: {
    detected: { type: Boolean, default: false },
    summary: { type: String, default: 'Not detected in policy' }
  },
  dataSelling: {
    detected: { type: Boolean, default: false },
    summary: { type: String, default: 'Not detected in policy' }
  },
  forcedArbitration: {
    detected: { type: Boolean, default: false },
    summary: { type: String, default: 'Not detected in policy' }
  },
  autoRenewal: {
    detected: { type: Boolean, default: false },
    summary: { type: String, default: 'Not detected in policy' }
  }
}, { _id: false });

// Main Schema for the entire Policy Audit
const auditSchema = new mongoose.Schema({
  appName: { 
    type: String, 
    required: true,
    trim: true // Automatically removes extra whitespace
  },
  safetyScore: { 
    type: Number, 
    required: true, 
    min: 1, 
    max: 100 // Score from 1 (Risky) to 100 (Safe)
  },
  summary: { 
    type: String, 
    required: true // AI Executive Summary
  },
  nutritionLabel: {
    type: nutritionLabelSchema,
    default: () => ({})
  },
  redFlags: [redFlagSchema], // Array containing all detected red flags
  createdAt: { 
    type: Date, 
    default: Date.now // Automatically stamps the current date/time
  }
});

export default mongoose.model('Audit', auditSchema);