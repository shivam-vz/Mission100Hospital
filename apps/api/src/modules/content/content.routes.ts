// ═══════════════════════════════════════════════════
// Mission100 — Content Management Routes
// ═══════════════════════════════════════════════════

import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireAdmin } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { paginationSchema, contentSchema } from '@mission100/validation';
import { HealthContent, User } from '../../models';
import { env } from '../../config';
import { GoogleGenAI, Type, Schema } from '@google/genai';
import { z } from 'zod';

const router = Router();
const ai = env.geminiApiKey ? new GoogleGenAI({ apiKey: env.geminiApiKey }) : null;

// Curated high-quality visuals and videos
const CURATED_MEDIA = {
  Diet: [
    {
      url: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=800",
      videoUrl: "https://www.youtube.com/watch?v=k5_p2b9F48g"
    },
    {
      url: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=800",
      videoUrl: "https://www.youtube.com/watch?v=Fk3Cq4Vh40s"
    }
  ],
  Fitness: [
    {
      url: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=800",
      videoUrl: "https://www.youtube.com/watch?v=UBMk30rjy0o"
    },
    {
      url: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=800",
      videoUrl: "https://www.youtube.com/watch?v=v7AYKMP6rOE"
    }
  ],
  Awareness: [
    {
      url: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=800",
      videoUrl: "https://www.youtube.com/watch?v=inpok4MKVLM"
    },
    {
      url: "https://images.unsplash.com/photo-1484665754804-74b091211472?q=80&w=800",
      videoUrl: "https://www.youtube.com/watch?v=8Xyr0Xn6Q8A"
    }
  ],
  "Mental Health": [
    {
      url: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=800",
      videoUrl: "https://www.youtube.com/watch?v=8Xyr0Xn6Q8A"
    },
    {
      url: "https://images.unsplash.com/photo-1484665754804-74b091211472?q=80&w=800",
      videoUrl: "https://www.youtube.com/watch?v=inpok4MKVLM"
    }
  ]
};

async function generateAIContent() {
  if (!ai) {
    throw new Error('Gemini API key is not configured.');
  }

  // Find or create an admin user for content authoring
  let author = await User.findOne({ role: 'ADMIN' });
  if (!author) {
    author = await User.create({
      email: 'system.health@mission100.local',
      role: 'ADMIN',
      profile: { firstName: 'Mission100', lastName: 'System' }
    });
  }

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      items: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Catchy and informative health headline" },
            description: { type: Type.STRING, description: "Short, engaging summary for the feed card" },
            type: { type: Type.STRING, enum: ['ARTICLE', 'VIDEO', 'TIP', 'DIET_PLAN', 'EXERCISE'] },
            category: { type: Type.STRING, enum: ['Diet', 'Fitness', 'Awareness', 'Mental Health'] },
            body: { type: Type.STRING, description: "Detailed article text or exercise routine. If type is VIDEO, this should provide key takeaways of the video." },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            mediaIndex: { type: Type.INTEGER, description: "Use 0 or 1 to match curated high-quality media assets." }
          },
          required: ['title', 'description', 'type', 'category', 'body', 'tags', 'mediaIndex']
        }
      }
    },
    required: ['items']
  };

  const prompt = `Generate 10 highly engaging preventive healthcare feed items.
  Ensure a mix of:
  - 4 Articles (e.g. nutrition/sleep science)
  - 2 Diet Plans (e.g. heart-healthy foods list or recipes)
  - 4 Videos (e.g. cardio exercises or breathing techniques)
  
  Map each item to a category (Diet, Fitness, Awareness, Mental Health) and type, and provide an integer mediaIndex (0 or 1).`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      systemInstruction: "You are Mission100's lead preventive healthcare expert. Write engaging, actionable, and medically accurate advice.",
      temperature: 0.8,
      responseMimeType: 'application/json',
      responseSchema: responseSchema,
    }
  });

  if (!response.text) {
    throw new Error('Gemini API returned no content.');
  }

  const parsed = JSON.parse(response.text);
  const items = parsed.items || [];

  const createdItems = [];
  for (const item of items) {
    const category = (item.category && CURATED_MEDIA[item.category as keyof typeof CURATED_MEDIA]) ? item.category : 'Diet';
    const mediaPool = CURATED_MEDIA[category as keyof typeof CURATED_MEDIA];
    const media = mediaPool[item.mediaIndex % mediaPool.length];

    const created = await HealthContent.create({
      title: item.title,
      description: item.description,
      type: item.type,
      category: category,
      body: item.body,
      tags: item.tags,
      thumbnailUrl: media.url,
      contentUrl: item.type === 'VIDEO' ? media.videoUrl : '',
      authorId: author._id,
      isPublished: true,
    });
    createdItems.push(created);
  }

  return createdItems;
}

// Custom validation schema for feed query parameters to prevent Zod stripping
const feedQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  search: z.string().optional(),
  category: z.string().optional(),
  type: z.string().optional(),
  tags: z.string().optional(),
  generate: z.string().optional(),
});

// ─── Get Content Feed ───
router.get('/', validate(feedQuerySchema, 'query'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, type, tags, search, page = 1, limit = 10, generate } = req.query as any;

    // Dynamically generate AI content if requested, or if DB is empty, or if we need more items for this page (unlimited scroll)
    const currentCount = await HealthContent.countDocuments({ isPublished: true });
    const skip = (Number(page) - 1) * Number(limit);
    const neededItems = skip + Number(limit);

    if (generate === 'true' || currentCount === 0 || currentCount < neededItems) {
      if (ai) {
        if (generate === 'true') {
          // Delete previous system-generated items to avoid duplicates on manual regeneration
          const systemAuthor = await User.findOne({ email: 'system.health@mission100.local' });
          if (systemAuthor) {
            await HealthContent.deleteMany({ authorId: systemAuthor._id });
          }
        }
        await generateAIContent();
      }
    }

    const query: any = { isPublished: true };

    if (category) query.category = category;
    if (type) query.type = type;
    if (tags) {
      const tagArray = (tags as string).split(',').map(t => t.trim());
      query.tags = { $in: tagArray };
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { excerpt: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }



    const [content, total] = await Promise.all([
      HealthContent.find(query)
        .populate({ path: 'authorId', select: 'profile.firstName profile.lastName' })
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      HealthContent.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: content,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
});

// ─── Get Content by Slug ───
router.get('/:slug', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const content = await HealthContent.findOneAndUpdate(
      { slug: req.params.slug, isPublished: true },
      { $inc: { viewCount: 1 } },
      { new: true }
    ).populate({ path: 'authorId', select: 'profile.firstName profile.lastName profile.avatar' });

    if (!content) {
      res.status(404).json({ success: false, error: 'Content not found.' });
      return;
    }

    res.json({ success: true, data: content });
  } catch (error) {
    next(error);
  }
});

// ─── Create Content (Admin/Doctor) ───
router.post('/', authenticate, requireAdmin, validate(contentSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = { ...req.body, author: req.user!.id };
    
    // Auto-generate slug if not provided
    if (!data.slug && data.title) {
      data.slug = data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    }

    const content = await HealthContent.create(data);

    res.status(201).json({ success: true, data: content, message: 'Content created successfully.' });
  } catch (error) {
    next(error);
  }
});

// ─── Update Content (Admin/Doctor) ───
router.put('/:id', authenticate, requireAdmin, validate(contentSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const content = await HealthContent.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!content) {
      res.status(404).json({ success: false, error: 'Content not found.' });
      return;
    }

    res.json({ success: true, data: content, message: 'Content updated successfully.' });
  } catch (error) {
    next(error);
  }
});

// ─── Delete Content (Admin) ───
router.delete('/:id', authenticate, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const content = await HealthContent.findByIdAndDelete(req.params.id);
    if (!content) {
      res.status(404).json({ success: false, error: 'Content not found.' });
      return;
    }

    res.json({ success: true, message: 'Content deleted successfully.' });
  } catch (error) {
    next(error);
  }
});

export default router;
