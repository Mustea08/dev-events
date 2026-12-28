import { Document, Model, Schema, Types, model, models } from 'mongoose';
import Event from './event.model';

export interface IBooking extends Document {
    eventId: Types.ObjectId;
    slug: string;
    email: string;
    createdAt: Date;
    updatedAt: Date;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const BookingSchema = new Schema<IBooking>(
    {
        eventId: {
            type: Schema.Types.ObjectId,
            ref: 'Event',
            required: [true, 'Event ID is required.'],
            index: true, // Speeds up lookups of all bookings for a given event.
        },
        slug: {
            type: String,
            required: [true, 'Event slug is required.'],
            trim: true,
            lowercase: true,
        },
        email: {
            type: String,
            required: [true, 'Email is required.'],
            trim: true,
            lowercase: true,
            validate: {
                validator: (value: string): boolean => EMAIL_REGEX.test(value),
                message: 'Please provide a valid email address.',
            },
        },
    },
    {
        timestamps: true,
    },
);

BookingSchema.index({ eventId: 1, email: 1 }, { unique: true });

BookingSchema.pre('save', async function () {
    // Ensure the referenced Event exists before persisting the booking.
    if (this.isNew || this.isModified('eventId')) {
        const eventExists = await Event.exists({ _id: this.eventId });
        if (!eventExists) {
            throw new Error(`Referenced event (${this.eventId.toString()}) does not exist.`);
        }
    }
});

// Reuse existing compiled model across Next.js hot reloads.
const Booking: Model<IBooking> =
    (models.Booking as Model<IBooking> | undefined) || model<IBooking>('Booking', BookingSchema);

export default Booking;
