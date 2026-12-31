import axios from "axios";
import type { Group, Meeting, MeetingInput, Stats } from "@/types";

const http = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:4000/api" });

export const api = {
    getGroups: () => http.get<Group[]>("/groups").then((r) => r.data),
    getMeetingsByGroup: (groupId: string) => http.get<Meeting[]>(`/groups/${groupId}/meetings`).then((r) => r.data),
    getMeeting: (id: string) => http.get<Meeting>(`/meetings/${id}`).then((r) => r.data),
    addMeeting: (meeting: MeetingInput) => http.post("/meetings", meeting).then((r) => r.data),
    updateMeeting: (id: string, meeting: MeetingInput) => http.put(`/meetings/${id}`, meeting).then((r) => r.data),
    deleteMeeting: (id: string) => http.delete(`/meetings/${id}`),
    getStats: () => http.get<Stats>("/stats").then((r) => r.data),
};
