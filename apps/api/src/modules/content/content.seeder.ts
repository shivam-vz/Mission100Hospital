import mongoose from 'mongoose';
import { HealthContent, User } from '../../models';
import { env } from '../../config';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

async function seedFeed() {
    try {
        console.log('Connecting to database...');
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/mission100');
        console.log('Connected.');

        // Find an admin user to be the author
        let author = await User.findOne({ role: 'ADMIN' });
        if (!author) {
            console.log('No admin found, creating a dummy author...');
            author = await User.create({
                email: 'system.health@mission100.local',
                role: 'ADMIN',
                profile: { firstName: 'Mission100', lastName: 'System' }
            });
        }

        console.log('Generating health content...');
        const items = [
            {
                title: "10 Superfoods for a Healthy Heart",
                description: "Discover the top 10 superfoods that can help lower cholesterol, reduce blood pressure, and improve overall heart health.",
                type: "ARTICLE",
                category: "Diet",
                body: "Eating a heart-healthy diet is essential for preventing cardiovascular disease. Some of the best foods for your heart include salmon (rich in omega-3 fatty acids), blueberries (packed with antioxidants), oatmeal (high in soluble fiber), and dark chocolate (contains flavonoids). Incorporating these foods into your daily meals can significantly improve your heart's function and longevity.",
                tags: ["Heart Health", "Nutrition", "Superfoods"]
            },
            {
                title: "Cardio for Beginners",
                description: "A quick 5-minute video guide to starting your cardio journey without overwhelming yourself.",
                type: "VIDEO",
                category: "Fitness",
                body: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
                tags: ["Fitness", "Cardio", "Beginners"]
            },
            {
                title: "Stay Hydrated!",
                description: "Wellness Tip of the Day: Drink at least 8 glasses of water daily.",
                type: "TIP",
                category: "Awareness",
                body: "Hydration is key to maintaining energy levels, clear skin, and proper organ function. Keep a water bottle with you at all times as a reminder to sip throughout the day.",
                tags: ["Hydration", "Wellness", "Daily Tip"]
            },
            {
                title: "Breast Cancer Screenings",
                description: "Awareness Campaign: Early detection saves lives. Schedule your screening today.",
                type: "ARTICLE",
                category: "Awareness",
                body: "Breast cancer is one of the most common cancers among women, but early detection through regular screenings and mammograms drastically increases the survival rate. We urge all women over the age of 40 to consult with their doctor about an appropriate screening schedule.",
                tags: ["Awareness", "Cancer", "Women's Health"]
            },
            {
                title: "7-Day Mediterranean Diet Plan",
                description: "A complete week-long diet plan focused on whole grains, healthy fats, and lean proteins.",
                type: "DIET_PLAN",
                category: "Diet",
                body: "The Mediterranean diet emphasizes eating primarily plant-based foods, such as fruits and vegetables, whole grains, legumes, and nuts. It replaces butter with healthy fats such as olive oil and canola oil, and uses herbs and spices instead of salt to flavor foods. Red meat is limited to no more than a few times a month, while fish and poultry are eaten at least twice a week.",
                tags: ["Diet", "Meal Plan", "Mediterranean"]
            }
        ];
        
        console.log(`Generated ${items.length} items. Inserting into database...`);

        for (const item of items) {
            await HealthContent.create({
                ...item,
                authorId: author._id,
                isPublished: true,
                thumbnailUrl: 'https://placehold.co/600x400/E2E8F0/1E293B?text=Health+Tip',
            });
        }

        console.log('Successfully seeded AI-generated health content!');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding feed:', error);
        process.exit(1);
    }
}

seedFeed();
