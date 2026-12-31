import { z } from "zod";
import { isValidObjectId } from "mongoose";

// Request-body validation for add / update meeting.
export const meetingInputSchema = z
    .object({
        groupId: z.string().refine(isValidObjectId, "Invalid group code"),
        start: z.coerce.date({ error: "Start date & time is required" }),
        end: z.coerce.date({ error: "End date & time is required" }),
        description: z.string().trim().min(1, "Description is required").max(1000),
        room: z.string().trim().min(1, "Room is required").max(100),
    })
    .strict()
    .refine((m) => m.start < m.end, { message: "Start time must be before end time", path: ["end"] });

export type MeetingInput = z.infer<typeof meetingInputSchema>;
