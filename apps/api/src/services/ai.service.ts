// ═══════════════════════════════════════════════════
// Mission100 — AI Conversation Service
// Encapsulates all Mongoose AI conversation operations
// Note: messages & summary embedded in AIConversation
// ═══════════════════════════════════════════════════

import { AIConversation } from '../models';

// ─── Get or Create Conversation ───
export async function getOrCreateConversation(data: {
    conversationId?: string;
    userId: string;
    consultationId?: string;
    type: string;
}) {
    if (data.conversationId) {
        const conversation = await AIConversation.findById(data.conversationId).lean();
        if (!conversation) throw new Error('Conversation not found.');
        return conversation;
    }

    const conversation = await AIConversation.create({
        userId: data.userId,
        consultationId: data.consultationId,
        type: data.type,
        messages: [],
    });

    return conversation.toObject();
}

// ─── Update Conversation ───
export async function updateConversation(conversationId: string, data: {
    messages?: Array<Record<string, unknown>>;
    summary?: Record<string, unknown>;
}) {
    const conversation = await AIConversation.findByIdAndUpdate(
        conversationId,
        data,
        { new: true }
    ).lean();

    return conversation;
}

// ─── Get Conversation History ───
export async function getConversationHistory(userId: string) {
    const conversations = await AIConversation.find({ userId })
        .sort({ createdAt: -1 })
        .limit(20)
        .lean();

    return conversations;
}

// ─── Get Conversation by ID ───
export async function getConversationById(conversationId: string) {
    const conversation = await AIConversation.findById(conversationId).lean();
    return conversation;
}