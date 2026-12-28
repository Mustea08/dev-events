'use server';

import { Booking } from '@/database';
import connectDB from '../mongodb';

export const createBooking = async ({ eventId, slug, email }: { eventId: string; slug: string; email: string }) => {
    try {
        await connectDB();
        const booking = await Booking.create({ eventId, slug, email });

        return {
            success: true,
            booking: {
                _id: String(booking._id),
                eventId: String(booking.eventId),
                slug: booking.slug,
                email: booking.email,
                createdAt: booking.createdAt.toISOString(),
                updatedAt: booking.updatedAt.toISOString(),
            },
        };
    } catch (error) {
        console.error('booking actions error:', error);
        return {
            success: false,
            message: 'Creating booking failed',
            error: error instanceof Error ? error.message : 'Creating booking failed',
        };
    }
};
