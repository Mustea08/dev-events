import { Event } from '@/database';
import connectToDatabase from '@/lib/mongodb';
import { v2 as cloudinary } from 'cloudinary';
import { NextRequest, NextResponse } from 'next/server';
export async function POST(req: NextRequest) {
    try {
        await connectToDatabase();
        const formData = await req.formData();
        let event;

        try {
            event = Object.fromEntries(formData.entries());
        } catch (e) {
            return NextResponse.json(
                {
                    message: 'Event Creation Failed',
                    error: e instanceof Error ? e.message : 'Unknown Error',
                },
                { status: 500 },
            );
        }

        const file = formData.get('image');

        if (!(file instanceof File) || file.size === 0) {
            return NextResponse.json(
                {
                    message: 'Image file is required',
                },
                { status: 400 },
            );
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const uploadResult = await new Promise((resolve, reject) => {
            cloudinary.uploader
                .upload_stream({ resource_type: 'image', folder: 'events' }, (error, result) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve(result);
                    }
                })
                .end(buffer);
        });

        event.image = (uploadResult as { secure_url: string }).secure_url;

        const parseArrayField = (field: unknown): unknown => {
            if (typeof field === 'string' && field.trim().startsWith('[')) {
                try {
                    return JSON.parse(field);
                } catch {
                    return field;
                }
            }
            return field;
        };

        if ('tags' in event) {
            event.tags = parseArrayField(event.tags) as FormDataEntryValue;
        }
        if ('agenda' in event) {
            event.agenda = parseArrayField(event.agenda) as FormDataEntryValue;
        }

        const createdEvent = await Event.create(event);
        return NextResponse.json(
            {
                message: 'Event Created successfully',
                event: createdEvent,
            },
            { status: 201 },
        );
    } catch (e) {
        console.error(e);
        return NextResponse.json(
            {
                message: 'Event Creation Failed',
                error: e instanceof Error ? e.message : 'Unknown Error',
            },
            { status: 500 },
        );
    }
}

//get all events
export async function GET() {
    try {
        await connectToDatabase();
        const events = await Event.find().sort({ createdAt: -1 });
        return NextResponse.json({ message: 'Events fetched successfully', events }, { status: 200 });
    } catch (e) {
        console.error(e);
        return NextResponse.json(
            {
                message: 'Failed to fetch events',
                error: e instanceof Error ? e.message : 'Unknown Error',
            },
            { status: 500 },
        );
    }
}

// a route that accepts a slug and returns the event details
