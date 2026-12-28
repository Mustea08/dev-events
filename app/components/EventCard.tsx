'use client';

import Image from 'next/image';
import Link from 'next/link';
import posthog from 'posthog-js';

interface Props {
    title: string;
    image: string;
    location: string;
    date: string;
    time: string;
    slug: string;
}

const EventCard = ({ event }: { event: Props }) => {
    return (
        <Link
            href={`/events/${event.slug}`}
            id="event-card"
            onClick={() =>
                posthog.capture('event_card_clicked', {
                    event_title: event.title,
                    event_slug: event.slug,
                    event_location: event.location,
                })
            }
        >
            <Image src={event.image} alt={event.title} width={410} height={300} className="poster" />
            <div className="flex flex-row gap-2">
                <Image src="/icons/pin.svg" alt="location" width={14} height={14} />
                <p className="location">{event.location}</p>
            </div>

            <p className="title">{event.title}</p>

            <div className="datetime">
                <div>
                    <Image src="/icons/calendar.svg" alt="calendar" width={14} height={14} />
                    <p>{event.date}</p>
                </div>
                <div>
                    <Image src="/icons/clock.svg" alt="clock" width={14} height={14} />
                    <p>{event.time}</p>
                </div>
            </div>
        </Link>
    );
};

export default EventCard;
