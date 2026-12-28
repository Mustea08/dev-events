'use server';

import { Event } from '@/database';
import connectDB from '../mongodb';

export async function getSimilarEventsBySlug(slug: string) {
    try {
        await connectDB();

        const event = await Event.findOne({ slug }).lean();
        if (!event) {
            return [];
        }

        const similarEvents = await Event.find({
            _id: { $ne: event._id },
            tags: { $in: event.tags ?? [] },
        }).lean(); // lean() to return plain objects instead of Mongoose Documents

        // Serialize ObjectId/Date fields into plain JSON-safe objects for Client Components
        return similarEvents.map(item => ({
            _id: String(item._id),
            title: item.title,
            image: item.image,
            location: item.location,
            date: item.date,
            time: item.time,
            slug: item.slug,
        }));
    } catch {
        return [];
    }
}
