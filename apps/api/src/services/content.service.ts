// ═══════════════════════════════════════════════════
// Mission100 — Content Service
// Encapsulates all Mongoose health content operations
// ═══════════════════════════════════════════════════

import { HealthContent } from '../models';

// ─── Get Published Content ───
export async function getPublishedContent(filters: {
    type?: string;
    category?: string;
    search?: string;
    page?: number;
    limit?: number;
}) {
    const { type, category, search, page = 1, limit = 10 } = filters;

    const query: Record<string, unknown> = { isPublished: true };
    if (type) query.type = type;
    if (category) query.category = { $regex: category, $options: 'i' };
    if (search) {
        query.$or = [
            { title: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
            { tags: search },
        ];
    }

    const skip = (page - 1) * limit;
    const [content, total] = await Promise.all([
        HealthContent.find(query)
            .populate('authorId', 'email profile')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),
        HealthContent.countDocuments(query),
    ]);

    return {
        content,
        meta: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    };
}

// ─── Get Content by ID (and increment viewCount) ───
export async function getContentById(contentId: string) {
    const content = await HealthContent.findByIdAndUpdate(
        contentId,
        { $inc: { viewCount: 1 } },
        { new: true }
    ).populate('authorId', 'email profile')
        .lean();

    return content;
}

// ─── Create Content ───
export async function createContent(data: Record<string, unknown>) {
    const content = await HealthContent.create(data);
    return content.toObject();
}

// ─── Update Content ───
export async function updateContent(contentId: string, data: Record<string, unknown>) {
    const content = await HealthContent.findByIdAndUpdate(
        contentId,
        data,
        { new: true }
    ).lean();
    return content;
}

// ─── Delete Content ───
export async function deleteContent(contentId: string) {
    await HealthContent.deleteOne({ _id: contentId });
}