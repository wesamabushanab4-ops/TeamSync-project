import { Search, X } from "lucide-react";
import { useText } from "@/text/text";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Segmented } from "@/components/ui/segmented";

export type StatusFilter = "all" | "upcoming" | "past";

export interface Filters {
    search: string;
    room: string;
    status: StatusFilter;
    from: string; // yyyy-mm-dd
    to: string;
}

export const emptyFilters: Filters = { search: "", room: "", status: "all", from: "", to: "" };

interface Props {
    filters: Filters;
    rooms: string[];
    onChange: (filters: Filters) => void;
}

export function MeetingFilters({ filters, rooms, onChange }: Props) {
    const { t } = useText();
    const set = <K extends keyof Filters>(key: K, value: Filters[K]) => onChange({ ...filters, [key]: value });
    const active = JSON.stringify(filters) !== JSON.stringify(emptyFilters);

    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1.2fr_1fr_1fr_auto] lg:items-end">
            <div className="grid gap-2">
                <Label htmlFor="search">{t("filters.search")}</Label>
                <div className="relative">
                    <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        id="search"
                        type="search"
                        placeholder={t("filters.searchPh")}
                        value={filters.search}
                        onChange={(e) => set("search", e.target.value)}
                        className="ps-9"
                    />
                </div>
            </div>
            <div className="grid gap-2">
                <Label htmlFor="room-filter">{t("filters.room")}</Label>
                <Select id="room-filter" value={filters.room} onChange={(e) => set("room", e.target.value)}>
                    <option value="">{t("filters.allRooms")}</option>
                    {rooms.map((r) => (
                        <option key={r} value={r}>
                            {r}
                        </option>
                    ))}
                </Select>
            </div>
            <div className="grid gap-2">
                <Label htmlFor="from">{t("filters.from")}</Label>
                <Input id="from" type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => set("from", e.target.value)} />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="to">{t("filters.to")}</Label>
                <Input id="to" type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => set("to", e.target.value)} />
            </div>
            <div className="flex flex-wrap items-end gap-2 sm:col-span-2 lg:col-span-1">
                <Segmented
                    label={t("filters.status")}
                    value={filters.status}
                    onChange={(v) => set("status", v)}
                    options={[
                        { value: "all", label: t("filters.all") },
                        { value: "upcoming", label: t("filters.upcoming") },
                        { value: "past", label: t("filters.past") },
                    ]}
                />
                {active && (
                    <Button variant="ghost" size="icon" onClick={() => onChange(emptyFilters)} aria-label={t("filters.clear")} title={t("filters.clear")}>
                        <X />
                    </Button>
                )}
            </div>
        </div>
    );
}

// Applies the filters to a list of meetings.
export function applyFilters<M extends { description: string; room: string; start: string }>(meetings: M[], f: Filters) {
    const q = f.search.trim().toLowerCase();
    const from = f.from ? new Date(`${f.from}T00:00`).getTime() : -Infinity;
    const to = f.to ? new Date(`${f.to}T23:59:59`).getTime() : Infinity;
    const now = Date.now();

    return meetings.filter((m) => {
        const start = new Date(m.start).getTime();
        if (q && !m.description.toLowerCase().includes(q) && !m.room.toLowerCase().includes(q)) return false;
        if (f.room && m.room !== f.room) return false;
        if (f.status === "upcoming" && start <= now) return false;
        if (f.status === "past" && start > now) return false;
        return start >= from && start <= to;
    });
}
