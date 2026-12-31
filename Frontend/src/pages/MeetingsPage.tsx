import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CalendarX2, LayoutGrid, Loader2, Plus, Rows3 } from "lucide-react";
import type { Group, Meeting } from "@/types";
import { api } from "@/services/api";
import { isFuture } from "@/lib/date";
import { useText } from "@/text/text";
import { useFormat } from "@/text/useFormat";
import { MeetingCard } from "@/components/MeetingCard";
import { MeetingsTable } from "@/components/MeetingsTable";
import { MeetingFilters, applyFilters, emptyFilters, type Filters } from "@/components/MeetingFilters";
import { buttonVariants } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Segmented } from "@/components/ui/segmented";

type View = "cards" | "table";
const VIEW_KEY = "meetingsView";

function savedView(): View {
    try {
        return localStorage.getItem(VIEW_KEY) === "table" ? "table" : "cards";
    } catch {
        return "cards";
    }
}

export function MeetingsPage() {
    const { t } = useText();
    const fmt = useFormat();

    // The selected group lives in the URL (?group=...) so it survives navigation back from add/edit.
    const [params, setParams] = useSearchParams();
    const groupId = params.get("group") ?? "";

    const [groups, setGroups] = useState<Group[]>([]);
    const [meetings, setMeetings] = useState<Meeting[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<unknown>(null);
    const [filters, setFilters] = useState<Filters>(emptyFilters);
    const [view, setView] = useState<View>(savedView);

    useEffect(() => {
        api.getGroups().then(setGroups).catch(setError);
    }, []);

    useEffect(() => {
        setFilters(emptyFilters);
        if (!groupId) return setMeetings([]);
        let ignore = false;
        setLoading(true);
        setError(null);
        api.getMeetingsByGroup(groupId)
            .then((data) => !ignore && setMeetings(data))
            .catch((err) => !ignore && setError(err))
            .finally(() => !ignore && setLoading(false));
        return () => {
            ignore = true;
        };
    }, [groupId]);

    function changeView(v: View) {
        setView(v);
        try {
            localStorage.setItem(VIEW_KEY, v);
        } catch {
            // not remembered; fine
        }
    }

    async function handleDelete(meeting: Meeting) {
        if (!window.confirm(t("meetings.confirmDelete", { name: meeting.description }))) return;
        try {
            await api.deleteMeeting(meeting._id);
            setMeetings((list) => list.filter((m) => m._id !== meeting._id));
        } catch (err) {
            setError(err);
        }
    }

    const rooms = useMemo(() => [...new Set(meetings.map((m) => m.room))].sort(), [meetings]);
    const shown = useMemo(() => applyFilters(meetings, filters), [meetings, filters]);
    const upcoming = meetings.filter((m) => isFuture(m.start)).length;

    return (
        <div className="grid gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{t("meetings.title")}</h1>
                    <p className="text-muted-foreground">{t("meetings.subtitle")}</p>
                </div>
                <Link to={groupId ? `/meetings/new?group=${groupId}` : "/meetings/new"} className={buttonVariants()}>
                    <Plus /> {t("meetings.add")}
                </Link>
            </div>

            <div className="grid gap-5 rounded-xl border bg-card p-4 shadow-sm">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div className="flex flex-wrap items-end gap-4">
                        <div className="grid w-full gap-2 sm:w-72">
                            <Label htmlFor="group">{t("meetings.group")}</Label>
                            <Select id="group" value={groupId} onChange={(e) => setParams(e.target.value ? { group: e.target.value } : {})}>
                                <option value="">{t("meetings.selectGroup")}</option>
                                {groups.map((g) => (
                                    <option key={g._id} value={g._id}>
                                        {g.name}
                                    </option>
                                ))}
                            </Select>
                        </div>
                        {groupId && !loading && meetings.length > 0 && (
                            <div className="flex h-10 items-center gap-4 text-sm">
                                <span className="flex items-center gap-1.5">
                                    <span className="size-3 rounded-full bg-orange-500" /> {t("meetings.upcomingCount", { n: upcoming })}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <span className="size-3 rounded-full bg-green-600" /> {t("meetings.pastCount", { n: meetings.length - upcoming })}
                                </span>
                            </div>
                        )}
                    </div>
                    <Segmented
                        label={t("view.label")}
                        value={view}
                        onChange={changeView}
                        options={[
                            { value: "cards", label: <><LayoutGrid /> {t("view.cards")}</> },
                            { value: "table", label: <><Rows3 /> {t("view.table")}</> },
                        ]}
                    />
                </div>

                {groupId && meetings.length > 0 && (
                    <div className="border-t pt-4">
                        <MeetingFilters filters={filters} rooms={rooms} onChange={setFilters} />
                    </div>
                )}
            </div>

            {error !== null && (
                <div role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                    {fmt.apiError(error)}
                </div>
            )}

            {loading ? (
                <div className="grid place-items-center py-16 text-muted-foreground">
                    <Loader2 className="size-6 animate-spin" />
                </div>
            ) : !groupId ? (
                <EmptyState text={t("meetings.noGroup")} />
            ) : meetings.length === 0 ? (
                error === null && <EmptyState text={t("meetings.noMeetings")} />
            ) : shown.length === 0 ? (
                <EmptyState text={t("meetings.noMatches")} />
            ) : (
                <>
                    {shown.length !== meetings.length && (
                        <p className="-mb-2 text-sm text-muted-foreground">{t("meetings.showing", { shown: shown.length, total: meetings.length })}</p>
                    )}
                    {view === "table" ? (
                        <MeetingsTable meetings={shown} onDelete={handleDelete} />
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {shown.map((m) => (
                                <MeetingCard key={m._id} meeting={m} onDelete={handleDelete} />
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

function EmptyState({ text }: { text: string }) {
    return (
        <div className="grid place-items-center gap-2 rounded-xl border border-dashed py-16 text-muted-foreground">
            <CalendarX2 className="size-8" />
            <p>{text}</p>
        </div>
    );
}
