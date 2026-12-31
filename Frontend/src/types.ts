export interface Group {
    _id: string;
    name: string;
}

export interface Meeting {
    _id: string;
    groupId: Group; // populated by the server
    start: string;
    end: string;
    description: string;
    room: string;
}

// Body sent to POST / PUT
export interface MeetingInput {
    groupId: string;
    start: string;
    end: string;
    description: string;
    room: string;
}

export interface GroupStats {
    _id: string;
    name: string;
    total: number;
    upcoming: number;
    past: number;
    minutes: number;
}

export interface Stats {
    totals: { groups: number; meetings: number; upcoming: number; past: number; minutes: number };
    perGroup: GroupStats[];
    nextMeeting: Meeting | null;
}
