import { IEvent } from '@/database';
import { cacheLife } from 'next/cache';
import { Suspense } from 'react';
import EventCard from './components/EventCard';
import ExploreBtn from './components/ExploreBtn';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

async function EventsList() {
    'use cache';
    cacheLife('hours');
    if (!BASE_URL) {
        return <p>Unable to load events right now.</p>;
    }

    const res = await fetch(`${BASE_URL}/api/events`);
    if (!res.ok) {
        return <p>Unable to load events right now.</p>;
    }

    const { events } = await res.json();

    return (
        <ul className="events">
            {events &&
                events.length > 0 &&
                events.map((event: IEvent) => (
                    <li key={event.title} className="list-none">
                        <EventCard event={event} />
                    </li>
                ))}
        </ul>
    );
}

const Home = () => {
    return (
        <section className="pt-6">
            <h1 className="text-center">
                The Hub for Every Dev <br /> Event You can&apos;t Miss.
            </h1>
            <p className="text-center mt-5">Hackathons, Workshops, meetups, and conferences all in one place.</p>
            <ExploreBtn />
            <div id="events" className="mt-20 space-y-7">
                <h3>Featured Events</h3>
                <Suspense fallback={<p>Loading events...</p>}>
                    <EventsList />
                </Suspense>
            </div>
        </section>
    );
};

export default Home;
