'use client';

import { createBooking } from '@/lib/actions/booking.actions';
import posthog from 'posthog-js';
import { useState } from 'react';

const BookEvent = ({ eventId, slug }: { eventId: string; slug: string }) => {
    const [email, setEmail] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        const { success, error } = await createBooking({ eventId, slug, email });
        if (success) {
            setSubmitted(true);
            posthog.capture('event_booked', { email, eventId, slug });
        } else {
            console.error('Booking Creation Failed', error);
            posthog.captureException(error);
        }
    };

    return (
        <div id="book-event">
            {submitted ? (
                <p className="text-sm"> Thank you for signing up! </p>
            ) : (
                <form onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor="email"> Email Address </label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            placeholder="Enter your email address"
                            required
                        />
                    </div>
                    <button type="submit" className="button-submit">
                        {' '}
                        Submit{' '}
                    </button>
                </form>
            )}
        </div>
    );
};

export default BookEvent;
