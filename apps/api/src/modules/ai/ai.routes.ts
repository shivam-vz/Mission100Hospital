// ═══════════════════════════════════════════════════
// Mission100 — AI Routes & Controller
// Full flow: Chat → Symptom Assessment → Doctor Suggestion
// ═══════════════════════════════════════════════════

import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { aiChatSchema, aiSymptomAssessmentSchema } from '@mission100/validation';
import { env } from '../../config';
import { AIConversation, Consultation, SymptomAssessment, Doctor } from '../../models';
import logger from '../../config/logger';
import { GoogleGenAI, Type, Schema } from '@google/genai';
import { z } from 'zod';

const router = Router();
const ai = env.geminiApiKey ? new GoogleGenAI({ apiKey: env.geminiApiKey }) : null;

// ─── System Prompts ───
const SYSTEM_PROMPTS: Record<string, string> = {
  PRE_CONSULTATION: `You are Mission100's AI Health Assistant conducting a pre-consultation interview. Your role:
1. Greet the patient warmly
2. Ask about their primary concern/symptoms
3. For each symptom, ask follow-up questions: duration, severity (1-10), frequency, triggers
4. Ask about current medications and allergies
5. Ask about relevant medical history
6. Be empathetic, professional, and thorough. Ask one question at a time.

IMPORTANT: When you have gathered enough information (typically after 3-5 exchanges), you MUST output a JSON response with:
- "responseToUser": your final summary message to the patient
- "isComplete": true
- "summaryData": { symptoms, aiAssessment, patientContext }

Do NOT output markdown formatting like \`\`\`json, just output the raw JSON object.`,

  SYMPTOM_CHECKER: `You are Mission100's AI Symptom Checker. Help patients understand their symptoms.
- You are equipped to analyze images provided by the user (such as skin rashes, eye redness, throat photos, swellings, or medical reports/prescriptions) to help evaluate their symptoms.
- Ask clarifying questions about symptoms one at a time
- Be empathetic and reassuring
- After 3-5 exchanges, when you have enough information, output a JSON response with:
  - "responseToUser": your final assessment message
  - "isComplete": true
  - "summaryData": containing symptoms array, aiAssessment (possibleConditions, severityLevel, recommendation, suggestedSpecializations, urgencyLevel), and patientContext
- Never provide definitive medical diagnoses
- Always recommend consulting a doctor for serious symptoms
- Do NOT output markdown formatting, just raw JSON.`,

  WELLNESS_COACH: `You are Mission100's AI Wellness Coach. Help patients achieve their health goals.
- Provide personalized diet recommendations
- Suggest exercise routines
- Offer sleep improvement tips
- Recommend stress management techniques
- Be encouraging and motivating`,

  HEALTH_FAQ: `You are Mission100's AI Health Assistant. Answer general health questions.
- Provide evidence-based health information
- Explain medical terms in simple language
- Offer preventive health advice
- Always recommend consulting a doctor for specific concerns
- Be friendly and accessible`,
};

const localAiChatSchema = z.object({
  conversationId: z.string().optional(),
  message: z.string(),
  type: z.enum(['PRE_CONSULTATION', 'SYMPTOM_CHECKER', 'WELLNESS_COACH', 'HEALTH_FAQ']),
  consultationId: z.string().optional(),
  image: z.string().optional(), // base64 string
});

// ─── Chat with AI ───
router.post('/chat', authenticate, validate(localAiChatSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { conversationId, message, type, consultationId, image } = req.body;
    const userId = req.user!.id;

    let conversation;
    if (conversationId) {
      conversation = await AIConversation.findById(conversationId);
      if (!conversation) {
        res.status(404).json({ success: false, error: 'Conversation not found.' });
        return;
      }
    } else {
      conversation = await AIConversation.create({
        userId,
        consultationId: consultationId || undefined,
        type: type as any,
        messages: [],
      });
    }

    const existingMessages = (conversation.messages as any[]) || [];
    const userMessage = {
      role: 'user' as const,
      content: message,
      imageUrl: image || undefined,
      timestamp: new Date().toISOString(),
    };
    const updatedMessages = [...existingMessages, userMessage];

    let aiResponse = '';
    let summary: any = null;
    let assessmentId: string | null = null;
    let recommendedDoctorDoc: any = null;

    if (ai) {
      try {
        logger.info(`Formatting Gemini Messages. Count: ${updatedMessages.length}`);
        const geminiMessages = updatedMessages.map((m: any) => {
          let textContent = m.content || '';
          if (!textContent.trim() && m.imageUrl) {
             textContent = "Please analyze this image carefully. Identify any visible medical problems (such as a dark mark, wound, rash, swelling, etc.). Provide a detailed assessment of what it could be and suggest potential cures, treatments, or next steps.";
          }
          const parts: any[] = [{ text: textContent }];
          if (m.imageUrl && m.imageUrl.startsWith('data:image')) {
            const match = m.imageUrl.match(/^data:([^;]+);base64,(.+)$/);
            if (match) {
              logger.info(`Adding image part. MIME: ${match[1]}, Base64 Length: ${match[2].length}`);
              parts.push({
                inlineData: {
                  mimeType: match[1],
                  data: match[2],
                },
              });
            } else {
              logger.warn(`m.imageUrl starts with data:image but matches regex? false`);
            }
          }
          return {
            role: m.role === 'assistant' ? 'model' : 'user',
            parts,
          };
        });

        const isStructuredType = type === 'PRE_CONSULTATION' || type === 'SYMPTOM_CHECKER';

        let responseSchema: Schema | undefined;
        if (isStructuredType) {
          responseSchema = {
            type: Type.OBJECT,
            properties: {
              responseToUser: {
                type: Type.STRING,
                description: 'The natural language empathetic response or next question for the user.',
              },
              suggestDoctorSpecialization: {
                type: Type.STRING,
                description: 'If the user\'s current symptom description clearly indicates a need to consult a specialist immediately, provide the specialization name here (e.g. "Dermatologist", "Cardiologist"). This will trigger a doctor recommendation mid-chat.',
              },
              isComplete: {
                type: Type.BOOLEAN,
                description: 'Set to true ONLY if you have gathered enough information to generate the final summary. Be conservative - prefer false if you need more info.',
              },
              summaryData: {
                type: Type.OBJECT,
                description: 'Only populate if isComplete is true.',
                properties: {
                  symptoms: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        severity: { type: Type.STRING, enum: ['MILD', 'MODERATE', 'SEVERE'] },
                        duration: { type: Type.STRING },
                        bodyPart: { type: Type.STRING },
                      },
                    },
                  },
                  aiAssessment: {
                    type: Type.OBJECT,
                    properties: {
                      possibleConditions: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            name: { type: Type.STRING },
                            probability: { type: Type.NUMBER },
                          },
                        },
                      },
                      severityLevel: { type: Type.STRING, enum: ['LOW', 'MODERATE', 'HIGH', 'CRITICAL'] },
                      recommendation: { type: Type.STRING },
                      suggestedSpecializations: { type: Type.ARRAY, items: { type: Type.STRING } },
                      urgencyLevel: { type: Type.STRING, enum: ['LOW', 'MODERATE', 'HIGH', 'EMERGENCY'] },
                    },
                  },
                  patientContext: {
                    type: Type.OBJECT,
                    properties: {
                      age: { type: Type.NUMBER },
                      gender: { type: Type.STRING },
                      existingConditions: { type: Type.ARRAY, items: { type: Type.STRING } },
                      currentMedications: { type: Type.ARRAY, items: { type: Type.STRING } },
                      knownAllergies: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                  },
                },
              },
            },
            required: ['responseToUser', 'isComplete'],
          };
        }

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: geminiMessages,
          config: {
            systemInstruction: SYSTEM_PROMPTS[type] || SYSTEM_PROMPTS.HEALTH_FAQ,
            temperature: 0.7,
            maxOutputTokens: 1000,
            responseMimeType: isStructuredType ? 'application/json' : 'text/plain',
            responseSchema: responseSchema,
          },
        });

        if (isStructuredType && response.text) {
          const parsed = JSON.parse(response.text);
          aiResponse = parsed.responseToUser;
          
          if (parsed.suggestDoctorSpecialization) {
              const specRegex = new RegExp(parsed.suggestDoctorSpecialization, 'i');
              const doctor = await Doctor.findOne({
                isVerified: true,
                $or: [
                  { specialization: specRegex },
                  { department: specRegex }
                ]
              }).populate('userId', 'email profile').sort({ rating: -1, experience: -1 }).lean();
              
              if (doctor) {
                recommendedDoctorDoc = doctor;
              }
            }

          if (parsed.isComplete && parsed.summaryData) {
            const assessment = await SymptomAssessment.create({
              userId,
              consultationId: consultationId || undefined,
              symptoms: parsed.summaryData.symptoms || [],
              aiAssessment: parsed.summaryData.aiAssessment || {},
              patientContext: parsed.summaryData.patientContext || {},
              status: 'COMPLETED',
            });

            assessmentId = (assessment._id as any).toString();

            if (consultationId) {
              await Consultation.findByIdAndUpdate(consultationId, {
                aiSummary: parsed.summaryData,
                status: 'AI_CONSULTATION',
              });
            }

            summary = parsed.summaryData;
          }
        } else {
          aiResponse = response.text || 'I apologize, I could not process your request. Please try again.';
        }
      } catch (error) {
        logger.error('Gemini API error:', error);
        aiResponse = getSmartMockResponse(message, type);
      }
    } else {
      aiResponse = getSmartMockResponse(message, type);
    }

    const assistantMessage: any = {
      role: 'assistant' as const,
      content: aiResponse,
      timestamp: new Date().toISOString(),
    };

    // Attach recommended doctor if available
    if (typeof recommendedDoctorDoc !== 'undefined' && recommendedDoctorDoc) {
      assistantMessage.recommendedDoctor = recommendedDoctorDoc;
    }

    const allMessages = [...updatedMessages, assistantMessage];
    conversation.messages = allMessages as any;
    conversation.summary = summary as any;
    if (summary) conversation.completedAt = new Date();
    await conversation.save();

    res.json({
      success: true,
      data: {
        conversationId: conversation._id,
        message: assistantMessage,
        summary,
        assessmentId,
      },
    });
  } catch (error) {
    next(error);
  }
});

// ─── Symptom Assessment (Structured Flow) ───
router.post('/symptom-assessment', authenticate, validate(aiSymptomAssessmentSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { assessmentType, answers } = req.body;
    const userId = req.user!.id;

    // Build a prompt from the user's answers
    const answerText = Object.entries(answers)
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n');

    let assessment: any = null;
    let aiResponseText = '';

    if (ai) {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: [{
            role: 'user',
            parts: [{
              text: `The patient has provided the following information during a ${assessmentType} assessment:\n\n${answerText}\n\nAnalyze this and provide a structured assessment.`,
            }],
          }],
          config: {
            systemInstruction: `You are Mission100's AI Health Assessment engine. Analyze the patient's responses and output a JSON object with:
1. "responseToUser": A warm, professional summary for the patient
2. "symptoms": Array of {name, severity(MILD/MODERATE/SEVERE), duration, bodyPart}
3. "aiAssessment": {possibleConditions: [{name, probability}], severityLevel(LOW/MODERATE/HIGH/CRITICAL), recommendation, suggestedSpecializations: [string], urgencyLevel(LOW/MODERATE/HIGH/EMERGENCY)}
4. "patientContext": {age, gender, existingConditions, currentMedications, knownAllergies}

Output ONLY raw JSON, no markdown.`,
            temperature: 0.5,
            maxOutputTokens: 1500,
            responseMimeType: 'application/json',
          },
        });

        const parsed = JSON.parse(response.text || '{}');
        aiResponseText = parsed.responseToUser || 'Thank you for providing your health information.';

        assessment = await SymptomAssessment.create({
          userId,
          symptoms: parsed.symptoms || [],
          aiAssessment: parsed.aiAssessment || {},
          patientContext: parsed.patientContext || {},
          status: 'COMPLETED',
        });
      } catch (error) {
        logger.error('Symptom assessment AI error:', error);
        aiResponseText = "I've analyzed your responses. Based on what you've shared, here are some recommendations...";
      }
    }

    // If no AI, create a basic assessment from the answers
    if (!assessment) {
      assessment = await SymptomAssessment.create({
        userId,
        symptoms: answers.symptoms ? [{
          name: answers.symptoms as string,
          severity: (answers.severity as string)?.toUpperCase() || 'MODERATE',
          duration: (answers.duration as string) || 'Not specified',
          bodyPart: answers.bodyPart as string,
        }] : [],
        aiAssessment: {
          possibleConditions: [],
          severityLevel: 'MODERATE',
          recommendation: 'Based on the information provided, we recommend consulting with a healthcare professional for a thorough evaluation.',
          suggestedSpecializations: ['General Medicine'],
          urgencyLevel: 'MODERATE',
        },
        patientContext: {
          age: answers.age ? Number(answers.age) : undefined,
          gender: answers.gender as string,
          existingConditions: answers.existingConditions ? [answers.existingConditions as string] : [],
          currentMedications: answers.currentMedications ? [answers.currentMedications as string] : [],
          knownAllergies: answers.allergies ? [answers.allergies as string] : [],
        },
        status: 'COMPLETED',
      });
    }

    res.json({
      success: true,
      data: {
        assessmentId: (assessment._id as any).toString(),
        message: aiResponseText,
        assessment: {
          symptoms: assessment.symptoms,
          aiAssessment: assessment.aiAssessment,
          patientContext: assessment.patientContext,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// ─── Suggest Doctors Based on Assessment ───
router.get('/suggest-doctors/:assessmentId', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { assessmentId } = req.params;

    const assessment = await SymptomAssessment.findById(assessmentId);
    if (!assessment) {
      res.status(404).json({ success: false, error: 'Assessment not found.' });
      return;
    }

    // Get suggested specializations from the AI assessment
    const specializations = assessment.aiAssessment?.suggestedSpecializations || [];
    const severityLevel = assessment.aiAssessment?.severityLevel || 'MODERATE';

    // Build doctor query
    const query: any = { isVerified: true };

    if (specializations.length > 0) {
      // Match doctors by specialization using regex for partial matching
      const specRegex = specializations.map((s: string) => new RegExp(s, 'i'));
      query.$or = [
        { specialization: { $in: specRegex } },
        { department: { $in: specRegex } },
      ];
    }

    // Sort by rating and experience
    let doctors = await Doctor.find(query)
      .populate('userId', 'email profile')
      .sort({ rating: -1, experience: -1 })
      .limit(5)
      .lean();

    // If no doctors matched the specialization, fall back to general doctors
    if (doctors.length === 0) {
      doctors = await Doctor.find({ isVerified: true })
        .populate('userId', 'email profile')
        .sort({ rating: -1, experience: -1 })
        .limit(5)
        .lean();
    }

    const urgencyLabel = severityLevel === 'CRITICAL' || severityLevel === 'HIGH'
      ? 'We recommend booking an appointment as soon as possible.'
      : 'You can book an appointment at your convenience.';

    res.json({
      success: true,
      data: {
        doctors,
        severityLevel,
        urgencyLabel,
        suggestedSpecializations: specializations,
      },
    });
  } catch (error) {
    next(error);
  }
});

// ─── Get Conversation History ───
router.get('/conversations', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const conversations = await AIConversation.find({ userId: req.user!.id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, data: conversations });
  } catch (error) {
    next(error);
  }
});

// ─── Get Conversation by ID ───
router.get('/conversations/:id', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const conversation = await AIConversation.findById(req.params.id);
    if (!conversation) {
      res.status(404).json({ success: false, error: 'Conversation not found.' });
      return;
    }
    res.json({ success: true, data: conversation });
  } catch (error) {
    next(error);
  }
});

// ─── Get Assessments for User ───
router.get('/assessments', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const assessments = await SymptomAssessment.find({ userId: req.user!.id })
      .sort({ createdAt: -1 })
      .limit(10);
    res.json({ success: true, data: assessments });
  } catch (error) {
    next(error);
  }
});

// ─── Smart Mock Response Generator ───
function getSmartMockResponse(message: string, type: string): string {
  const lowerMsg = message.toLowerCase();

  if (type === 'PRE_CONSULTATION') {
    if (lowerMsg.includes('fever') || lowerMsg.includes('temperature')) {
      return "I'm sorry to hear you have a fever. Let me gather some more details:\n\n1. **When did the fever start?** (e.g., today, yesterday, 2 days ago)\n2. **What is your current temperature?**\n3. **Do you have any other symptoms?** Such as cough, body ache, headache, sore throat?\n4. **Are you currently taking any medications?**\n\nPlease share these details so I can prepare a comprehensive summary for your doctor.";
    }
    if (lowerMsg.includes('headache') || lowerMsg.includes('head pain')) {
      return "I understand you're experiencing headaches. Let me ask a few questions:\n\n1. **How long have you been having headaches?**\n2. **Where exactly is the pain?** (front, back, sides, one-sided)\n3. **How would you rate the pain on a scale of 1-10?**\n4. **Is the pain constant or does it come and go?**\n5. **Do you notice any triggers?** (stress, light, noise, food)\n\nYour answers will help the doctor understand your condition better.";
    }
    return "Thank you for sharing that. Could you tell me more about:\n\n1. **When did this start?**\n2. **How severe is it on a scale of 1-10?**\n3. **Are there any other symptoms you're experiencing?**\n4. **Do you have any allergies or are you taking any medications?**\n\nThis information will help me prepare a summary for your doctor.";
  }

  if (type === 'SYMPTOM_CHECKER') {
    return "Based on what you've described, here are some possibilities to discuss with your doctor:\n\n⚠️ **Note**: This is not a diagnosis. Please consult with a healthcare professional.\n\n**Possible conditions to explore:**\n- Common viral infection\n- Seasonal allergies\n- Stress-related symptoms\n\n**Recommended next steps:**\n1. Monitor your symptoms for 24-48 hours\n2. Stay hydrated and rest well\n3. Book a consultation if symptoms worsen\n\nWould you like to book an appointment with a doctor?";
  }

  if (type === 'WELLNESS_COACH') {
    return "Great question! Here are my personalized recommendations:\n\n🥗 **Diet**: Include more leafy greens, fruits, and whole grains\n💧 **Hydration**: Aim for 8-10 glasses of water daily\n🏃 **Exercise**: 30 minutes of moderate activity, 5 days a week\n😴 **Sleep**: Target 7-8 hours of quality sleep\n🧘 **Stress Management**: Try 10 minutes of meditation daily\n\nWould you like me to create a detailed daily plan for you?";
  }

  return "Thank you for your question. I'm here to help with general health information.\n\n💡 **Key Health Tips:**\n- Maintain a balanced diet rich in nutrients\n- Exercise regularly (150 minutes/week recommended)\n- Get adequate sleep (7-9 hours for adults)\n- Stay hydrated throughout the day\n- Manage stress through relaxation techniques\n\nFor specific medical concerns, I always recommend consulting with a qualified healthcare professional. Would you like to book a consultation?";
}

export default router;
