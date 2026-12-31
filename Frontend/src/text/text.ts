// All UI text in one place, so wording is easy to find and change.
const text = {
    "nav.home": "Home",
    "nav.dashboard": "Dashboard",
    "nav.meetings": "Meetings",
    "nav.add": "Add Meeting",
    "nav.about": "About",
    "app.name": "TeamSync",
    "footer": "TeamSync · Development-team meeting management",

    "home.badge": "Meeting management for dev teams",
    "home.title": "Keep every development team",
    "home.titleHighlight": "in sync",
    "home.intro":
        "TeamSync helps a high-tech company organize the meetings of its development groups. Pick a team to see its schedule, book a room for a new meeting, update details when plans change, and clear out meetings that were cancelled, all from one clean dashboard.",
    "home.viewMeetings": "View meetings",
    "home.schedule": "Schedule a meeting",
    "home.imgAlt": "Illustration of a team meeting around a board with a calendar",
    "home.f1.title": "Every team",
    "home.f1.text": "UI, Mobile, React, Backend: one place for all development groups.",
    "home.f2.title": "Plan ahead",
    "home.f2.text": "Book rooms and schedule meetings with built-in time and room-clash validation.",
    "home.f3.title": "At a glance",
    "home.f3.text": "Upcoming meetings in orange, past ones in green, with durations and a team dashboard.",

    "about.title": "About TeamSync",
    "about.text":
        "TeamSync is a meeting-management system for the development groups of a high-tech company. Each group (for example the UI Team, Mobile Team or React Team) has its own list of meetings. For every meeting the system stores the start and end time, a description and the meeting room. You can browse, search and filter meetings by group, add new ones, update existing ones and delete meetings that are no longer needed. Upcoming meetings appear in orange and past meetings in green, every meeting shows its duration, and the system stops two meetings from booking the same room at the same time.",
    "about.db.title": "Database",
    "about.db.text": "MongoDB with two collections: groups and meetings (meeting.groupId → group._id).",
    "about.be.title": "Backend",
    "about.be.text": "Node.js + Express REST API in TypeScript, Mongoose, Zod validation, Helmet, CORS, rate limiting and automated tests.",
    "about.fe.title": "Frontend",
    "about.fe.text": "React + TypeScript with Vite, React Router, Axios and Tailwind CSS (shadcn/ui-style components).",
    "about.devName": "Wesam Gadban",
    "about.devRole": "Full-Stack Developer · John Bryce student",
    "about.devBio": "I built TeamSync so development teams can book meeting rooms without double-booking, even when two people book at the same moment. It runs on React, Node.js and MongoDB.",

    "dash.title": "Dashboard",
    "dash.subtitle": "An overview of meetings across all development groups.",
    "dash.meetings": "Total meetings",
    "dash.upcoming": "Upcoming",
    "dash.past": "Past",
    "dash.hours": "Hours booked",
    "dash.next": "Next meeting",
    "dash.noNext": "No upcoming meetings are scheduled.",
    "dash.perTeam": "Meetings per team",
    "dash.perTeamSub": "Upcoming and past meetings for each development group",
    "dash.team": "Team",
    "dash.total": "Total",
    "dash.bookedTime": "Booked time",
    "dash.openTeam": "Open {team} meetings",
    "dash.showTable": "Show as table",
    "dash.showChart": "Show as chart",

    "meetings.title": "Meetings",
    "meetings.subtitle": "Choose a development group to see its meetings.",
    "meetings.add": "Add meeting",
    "meetings.group": "Development group",
    "meetings.selectGroup": "Select a group…",
    "meetings.upcomingCount": "{n} upcoming",
    "meetings.pastCount": "{n} past",
    "meetings.noGroup": "No group selected yet.",
    "meetings.noMeetings": "This group has no meetings.",
    "meetings.noMatches": "No meetings match your filters.",
    "meetings.showing": "Showing {shown} of {total}",
    "meetings.confirmDelete": "Delete \"{name}\"?",

    "filters.search": "Search",
    "filters.searchPh": "Description or room…",
    "filters.room": "Room",
    "filters.allRooms": "All rooms",
    "filters.status": "Status",
    "filters.all": "All",
    "filters.upcoming": "Upcoming",
    "filters.past": "Past",
    "filters.from": "From",
    "filters.to": "To",
    "filters.clear": "Clear filters",
    "view.label": "View",
    "view.cards": "Cards",
    "view.table": "Table",

    "meeting.upcoming": "Upcoming",
    "meeting.done": "Done",
    "meeting.date": "Date",
    "meeting.time": "Time",
    "meeting.room": "Room",
    "meeting.duration": "Duration",
    "meeting.description": "Description",
    "meeting.status": "Status",
    "meeting.actions": "Actions",
    "meeting.edit": "Edit meeting",
    "meeting.delete": "Delete meeting",

    "form.addTitle": "Add meeting",
    "form.addDesc": "All fields are required. The meeting must start in the future.",
    "form.editTitle": "Edit meeting",
    "form.editDesc": "All fields are required. Past meetings can be edited too.",
    "form.group": "Development group",
    "form.start": "Start",
    "form.end": "End",
    "form.description": "Description",
    "form.descPh": "What is this meeting about?",
    "form.room": "Room",
    "form.roomPh": "e.g. Blue Room",
    "form.cancel": "Cancel",
    "form.add": "Add meeting",
    "form.save": "Save changes",
    "form.duration": "Duration:",

    "err.group": "Please choose a group",
    "err.start": "Start date & time is required",
    "err.end": "End date & time is required",
    "err.description": "Description is required",
    "err.room": "Room is required",
    "err.startPast": "Start time cannot be in the past",
    "err.order": "End time must be after start time",

    "errors.NOT_FOUND": "The requested item was not found.",
    "errors.ROOM_TAKEN": "{room} is already booked by {group} on {date}, {time}. Choose another room or time.",
    "errors.START_IN_PAST": "Start time cannot be in the past.",
    "errors.ROOM_BUSY": "This room is being booked right now. Please try again.",
    "errors.START_AFTER_END": "End time must be after start time.",
    "errors.VALIDATION": "Some fields are missing or invalid.",
    "errors.network": "Cannot reach the server. Is the backend running?",
    "errors.generic": "Something went wrong.",

    "dur.h": "h",
    "dur.m": "m",

    "notFound.text": "This page does not exist.",
    "notFound.back": "Back home",
};

export type TextKey = keyof typeof text;

export const locale = "en-GB"; // date & time formatting

// Looks up a text and fills in {placeholders}: t("meetings.upcomingCount", { n: 3 }) -> "3 upcoming"
export function t(key: TextKey, vars?: Record<string, string | number>) {
    return text[key].replace(/\{(\w+)\}/g, (_, name) => String(vars?.[name] ?? `{${name}}`));
}

export function hasText(key: string): key is TextKey {
    return key in text;
}

export function useText() {
    return { t, locale };
}
