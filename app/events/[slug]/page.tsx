import BookEvent from '@/app/components/BookEvent';
import EventCard from '@/app/components/EventCard';
import { getSimilarEventsBySlug } from '@/lib/actions/event.actions';
import { cacheLife } from 'next/cache';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

async function getEvent(slug: string) {
    'use cache';
    cacheLife('hours');

    const res = await fetch(`${BASE_URL}/api/events/${slug}`);
    if (!res.ok) {
        return null;
    }

    const { event } = await res.json();
    return event ?? null;
}

const EventAgenda = ({ agendaItems }: { agendaItems: string[] }) => {
    return (
        <div className="agenda">
            <h2>Event Agenda</h2>
            <ul>
                {agendaItems.map(item => (
                    <li key={item}>{item}</li>
                ))}
            </ul>
        </div>
    );
};

const EventDetailItem = ({ icon, alt, label }: { icon: string; alt: string; label: string }) => {
    return (
        <div className="flex-row-gap-2 items-center ">
            <Image src={icon} alt={alt} width={17} height={17} />
            <p>{label}</p>
        </div>
    );
};

const EventTags = ({ tags }: { tags: string[] }) => {
    return (
        <div className="flex flex-row gap-1.5 flex-wrap">
            {tags.map((tag, index) => (
                <div key={index} className="pill">
                    {tag}
                </div>
            ))}
        </div>
    );
};

async function EventDetails({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const event = await getEvent(slug);

    const booking = 10;

    if (!event) {
        notFound();
    }

    const { description, image, overview, date, location, time, mode, audience, agenda, organizer, tags } = event;

    const similarEvents = await getSimilarEventsBySlug(slug);

    return (
        <section id="event">
            <div className="header">
                <h1>Event Description</h1>
                <p>{description}</p>
                <div className="details">
                    {/* Left side - Event content */}
                    <div className="content">
                        <Image src={image} alt="Event Banner" width={800} height={800} className="banner" />
                        <section className="flex-col-gap-2">
                            <h2>Overview</h2>
                            <p>{overview}</p>
                        </section>

                        <section className="flex-col-gap-2">
                            <h2>Event Details</h2>
                            <EventDetailItem icon="/icons/calendar.svg" alt="Calendar" label={date} />
                            <EventDetailItem icon="/icons/clock.svg" alt="Clock" label={time} />
                            <EventDetailItem icon="/icons/pin.svg" alt="Location" label={location} />
                            <EventDetailItem icon="/icons/mode.svg" alt="Mode" label={mode} />
                            <EventDetailItem icon="/icons/audience.svg" alt="Audience" label={audience} />
                        </section>

                        <EventAgenda agendaItems={agenda} />

                        <section className="flex-col-gap-2">
                            <h2>About the Organizer</h2>
                            <p>{organizer}</p>
                            <EventTags tags={tags} />
                        </section>
                    </div>

                    {/* Right side - Booking Form */}
                    <aside className="booking">
                        <div className="signup-card">
                            <h2>Book your spot</h2>
                            {booking > 0 ? (
                                <p className="text-sm">Join {booking} people who have already booked their spot</p>
                            ) : (
                                <p className="text-sm">Be the first to book you spot</p>
                            )}
                            <BookEvent eventId={event._id} slug={event.slug} />
                        </div>
                    </aside>
                </div>
            </div>
            <div className="flex w-full flex-col gap-4 pt-20">
                <h2>Similar Events</h2>
                {similarEvents.length > 0 &&
                    similarEvents.map(similarEvent => <EventCard key={similarEvent._id} event={similarEvent} />)}
            </div>
        </section>
    );
}

const EventDetailsPage = ({ params }: { params: Promise<{ slug: string }> }) => {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <EventDetails params={params} />
        </Suspense>
    );
};

export default EventDetailsPage;
