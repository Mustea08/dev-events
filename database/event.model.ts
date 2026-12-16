import { Document, Model, Schema, model, models } from "mongoose";

export interface IEvent extends Document {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string;
  time: string;
  mode: string;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const nonEmptyString = {
  validator: (value: string): boolean => value.trim().length > 0,
  message: "Field cannot be empty.",
};

const nonEmptyStringArray = {
  validator: (values: string[]): boolean =>
    Array.isArray(values) &&
    values.length > 0 &&
    values.every((item) => item.trim().length > 0),
  message: "Must contain at least one non-empty item.",
};

/**
 * Converts a title into a URL-safe lowercase slug.
 */
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Validates and normalizes a date string to ISO-8601 date format (YYYY-MM-DD).
 */
function normalizeDate(dateStr: string): string {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Invalid event date: "${dateStr}".`);
  }
  return parsed.toISOString().split("T")[0];
}

/**
 * Validates and normalizes 12-hour or 24-hour time strings into 24-hour "HH:MM" format.
 */
function normalizeTime(timeStr: string): string {
  const match = timeStr
    .trim()
    .match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);

  if (!match) {
    throw new Error(`Invalid event time: "${timeStr}". Expected HH:MM or HH:MM AM/PM.`);
  }

  let hours = Number.parseInt(match[1], 10);
  const minutes = Number.parseInt(match[2], 10);
  const period = match[3]?.toUpperCase();

  if (minutes < 0 || minutes > 59) {
    throw new Error(`Invalid minutes in event time: "${timeStr}".`);
  }

  if (period) {
    if (hours < 1 || hours > 12) {
      throw new Error(`Invalid 12-hour time: "${timeStr}".`);
    }
    if (period === "PM" && hours !== 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;
  } else if (hours < 0 || hours > 23) {
    throw new Error(`Invalid 24-hour time: "${timeStr}".`);
  }

  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
}

const EventSchema = new Schema<IEvent>(
  {
    title: {
      type: String,
      required: [true, "Title is required."],
      trim: true,
      validate: nonEmptyString,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required."],
      trim: true,
      validate: nonEmptyString,
    },
    overview: {
      type: String,
      required: [true, "Overview is required."],
      trim: true,
      validate: nonEmptyString,
    },
    image: {
      type: String,
      required: [true, "Image is required."],
      trim: true,
      validate: nonEmptyString,
    },
    venue: {
      type: String,
      required: [true, "Venue is required."],
      trim: true,
      validate: nonEmptyString,
    },
    location: {
      type: String,
      required: [true, "Location is required."],
      trim: true,
      validate: nonEmptyString,
    },
    date: {
      type: String,
      required: [true, "Date is required."],
      trim: true,
      validate: nonEmptyString,
    },
    time: {
      type: String,
      required: [true, "Time is required."],
      trim: true,
      validate: nonEmptyString,
    },
    mode: {
      type: String,
      required: [true, "Mode is required."],
      trim: true,
      validate: nonEmptyString,
    },
    audience: {
      type: String,
      required: [true, "Audience is required."],
      trim: true,
      validate: nonEmptyString,
    },
    agenda: {
      type: [String],
      required: [true, "Agenda is required."],
      validate: nonEmptyStringArray,
    },
    organizer: {
      type: String,
      required: [true, "Organizer is required."],
      trim: true,
      validate: nonEmptyString,
    },
    tags: {
      type: [String],
      required: [true, "Tags are required."],
      validate: nonEmptyStringArray,
    },
  },
  {
    timestamps: true,
  }
);

EventSchema.pre("save", function () {
  // Regenerate slug only when the title is new or has been modified.
  if (this.isModified("title") || !this.slug) {
    const generated = generateSlug(this.title);
    if (!generated) {
      throw new Error("Title must contain alphanumeric characters to generate a slug.");
    }
    this.slug = generated;
  }

  // Normalize date and time whenever they are set or updated.
  if (this.isModified("date")) {
    this.date = normalizeDate(this.date);
  }

  if (this.isModified("time")) {
    this.time = normalizeTime(this.time);
  }
});

// Reuse existing compiled model across Next.js hot reloads.
const Event: Model<IEvent> =
  (models.Event as Model<IEvent> | undefined) ||
  model<IEvent>("Event", EventSchema);

export default Event;
