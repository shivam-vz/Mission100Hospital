// ═══════════════════════════════════════════════════
// Mission100 — Content Management Routes
// ═══════════════════════════════════════════════════

import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireAdmin } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { paginationSchema, contentSchema } from '@mission100/validation';
import { HealthContent } from '../../models';

const router = Router();

// ─── Get Content Feed ───
router.get('/', validate(paginationSchema, 'query'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, type, tags, search, page = 1, limit = 10 } = req.query;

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

    const skip = (Number(page) - 1) * Number(limit);

    const [content, total] = await Promise.all([
      HealthContent.find(query)
        .populate({ path: 'author', select: 'profile.firstName profile.lastName' })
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
    ).populate({ path: 'author', select: 'profile.firstName profile.lastName profile.avatar' });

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
