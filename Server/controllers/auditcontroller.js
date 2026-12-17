// server/controllers/auditController.js
import { GoogleGenAI, Type } from '@google/genai';
import Audit from '../models/Audit.js';

// Helper function to call GenAI with model fallback
async function generateAuditWithFallback(ai, contents, config) {
  const models = ['gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
  let lastError;

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config
      });
      return response;
    } catch (err) {
      console.warn(`Model ${model} failed, attempting fallback...`, err.message);
      lastError = err;
    }
  }
  throw lastError;
}

// POST /api/audit
export const createAudit = async (req, res) => {
  try {
    const { appName, textContent } = req.body;

    if (!appName || !textContent) {
      return res.status(400).json({ error: 'App name and policy text are required.' });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const contents = `You are TermsGuard, an elite legal-tech AI auditor. Analyze the following Privacy Policy / Terms of Service for "${appName}". 
Evaluate hidden user risks, AI model training consent, data broker selling, forced arbitration / class action waivers, and unfair billing or auto-renewals.
For every red flag detected, include a verbatim quotation or excerpt from the provided text to serve as verified evidence.

Policy Text:
${textContent}`;

    const config = {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          safetyScore: { 
            type: Type.INTEGER, 
            description: 'Overall safety rating from 1 (Extreme Risk) to 100 (Safe & Fair)' 
          },
          summary: { 
            type: Type.STRING, 
            description: 'A 2-3 sentence executive summary of the agreement' 
          },
          nutritionLabel: {
            type: Type.OBJECT,
            properties: {
              aiTraining: {
                type: Type.OBJECT,
                properties: {
                  detected: { type: Type.BOOLEAN, description: 'True if service uses user content or personal data to train AI models' },
                  summary: { type: Type.STRING, description: 'Brief explanation of AI training status' }
                },
                required: ['detected', 'summary']
              },
              dataSelling: {
                type: Type.OBJECT,
                properties: {
                  detected: { type: Type.BOOLEAN, description: 'True if service sells, shares, or monetizes user data with third-party advertisers or brokers' },
                  summary: { type: Type.STRING, description: 'Brief explanation of data selling status' }
                },
                required: ['detected', 'summary']
              },
              forcedArbitration: {
                type: Type.OBJECT,
                properties: {
                  detected: { type: Type.BOOLEAN, description: 'True if user waives right to sue in court or join class actions' },
                  summary: { type: Type.STRING, description: 'Brief explanation of arbitration status' }
                },
                required: ['detected', 'summary']
              },
              autoRenewal: {
                type: Type.OBJECT,
                properties: {
                  detected: { type: Type.BOOLEAN, description: 'True if subscription auto-renews or imposes hidden fees' },
                  summary: { type: Type.STRING, description: 'Brief explanation of billing status' }
                },
                required: ['detected', 'summary']
              }
            },
            required: ['aiTraining', 'dataSelling', 'forcedArbitration', 'autoRenewal']
          },
          redFlags: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING, description: 'e.g., Data Privacy, AI Training, Forced Arbitration, Billing, Account Termination' },
                severity: { type: Type.STRING, description: 'HIGH, MEDIUM, or LOW' },
                description: { type: Type.STRING, description: 'Clear explanation of the risk' },
                quote: { type: Type.STRING, description: 'Direct verbatim quote or excerpt from the policy text demonstrating this risk' }
              },
              required: ['category', 'severity', 'description']
            }
          }
        },
        required: ['safetyScore', 'summary', 'nutritionLabel', 'redFlags']
      }
    };

    const response = await generateAuditWithFallback(ai, contents, config);
    const parsedAuditData = JSON.parse(response.text);

    const newAudit = await Audit.create({
      appName,
      safetyScore: parsedAuditData.safetyScore,
      summary: parsedAuditData.summary,
      nutritionLabel: parsedAuditData.nutritionLabel,
      redFlags: parsedAuditData.redFlags,
      createdAt: new Date()
    });

    res.status(201).json(newAudit);
  } catch (error) {
    console.error('Audit Error:', error);
    res.status(500).json({ error: error.message || 'Failed to analyze policy text with AI.' });
  }
};

// GET /api/audits
export const getAuditHistory = async (req, res) => {
  try {
    const audits = await Audit.find().sort({ createdAt: -1 }).limit(50);
    res.status(200).json(audits);
  } catch (error) {
    console.error('History Fetch Error:', error);
    res.status(500).json({ error: 'Failed to fetch audit history.' });
  }
};

// DELETE /api/audits/:id
export const deleteAudit = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Audit.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Audit record not found.' });
    }
    res.status(200).json({ message: 'Audit deleted successfully.', id });
  } catch (error) {
    console.error('Delete Audit Error:', error);
    res.status(500).json({ error: 'Failed to delete audit record.' });
  }
};