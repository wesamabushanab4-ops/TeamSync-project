import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BarChart3, CalendarDays, CheckCircle2, Clock, DoorOpen, Loader2, Rows3, Timer, Users } from "lucide-react";
import type { GroupStats, Stats } from "@/types";
import { api } from "@/services/api";
import { useText, type TextKey } from "@/text/text";
import { useFormat } from "@/text/useFormat";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

// Chart colors: validated pair (colorblind-safe) in the app's upcoming=orange / past=green semantics.
const UPCOMING = "#fb923c";
const PAST = "#15803d";

export function DashboardPage() {
    const { t } = useText();
    const fmt = useFormat();
    const [stats, setStats] = useState<Stats | null>(null);
    const [error, setError] = useState<unknown>(null);

    useEffect(() => {
        api.getStats().then(setStats).catch(setError);
    }, []);

    if (error !== null)
        return (
            <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {fmt.apiError(error)}
            </p>
        );
    if (!stats) return <Loader2 className="mx-auto mt-16 size-6 animate-spin text-muted-foreground" />;

    const { totals, nextMeeting } = stats;
    const hours = Math.round((totals.minutes / 60) * 10) / 10;

    return (
        <div className="grid gap-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">{t("dash.title")}</h1>
                <p className="text-muted-foreground">{t("dash.subtitle")}</p>
            </div>

            <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <StatTile icon={<CalendarDays />} label={t("dash.meetings")} value={totals.meetings} />
                <StatTile icon={<Clock />} label={t("dash.upcoming")} value={totals.upcoming} accent="text-orange-600" />
                <StatTile icon={<CheckCircle2 />} label={t("dash.past")} value={totals.past} accent="text-green-700" />
                <StatTile icon={<Timer />} label={t("dash.hours")} value={hours} />
            </section>

            <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
                <TeamChart groups={stats.perGroup} />

                <Card className="border-t-4 border-t-orange-500">
                    <CardHeader>
                        <CardDescription className="font-semibold uppercase tracking-wide">{t("dash.next")}</CardDescription>
                        {nextMeeting ? <CardTitle className="text-xl leading-snug">{nextMeeting.description}</CardTitle> : null}
                    </CardHeader>
                    <CardContent>
                        {nextMeeting ? (
                            <dl className="grid gap-3 text-sm">
                                <Row icon={<Users />} label={t("dash.team")}>
                                    <Link to={`/meetings?group=${nextMeeting.groupId._id}`} className="font-medium text-primary hover:underline">
                                        {nextMeeting.groupId.name}
                                    </Link>
                                </Row>
                                <Row icon={<CalendarDays />} label={t("meeting.date")}>{fmt.date(nextMeeting.start)}</Row>
                                <Row icon={<Clock />} label={t("meeting.time")}>
                                    {fmt.timeRange(nextMeeting.start, nextMeeting.end)} · {fmt.duration(nextMeeting.start, nextMeeting.end)}
                                </Row>
                                <Row icon={<DoorOpen />} label={t("meeting.room")}>{nextMeeting.room}</Row>
                            </dl>
                        ) : (
                            <p className="text-muted-foreground">{t("dash.noNext")}</p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

function StatTile({ icon, label, value, accent }: { icon: ReactNode; label: string; value: number; accent?: string }) {
    return (
        <Card className="p-5">
            <div className="flex items-center gap-2 text-sm text-muted-foreground [&_svg]:size-4">
                {icon}
                {label}
            </div>
            <p className={`mt-2 text-3xl font-extrabold tabular-nums ${accent ?? ""}`}>{value}</p>
        </Card>
    );
}

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
    return (
        <div className="flex items-center gap-2 text-muted-foreground [&_svg]:size-4">
            {icon}
            <dt className="sr-only">{label}</dt>
            <dd className="text-foreground">{children}</dd>
        </div>
    );
}

const tableColumns: TextKey[] = ["dash.team", "dash.upcoming", "dash.past", "dash.total", "dash.bookedTime"];

// Horizontal stacked bars: upcoming + past meetings per team. Hover/focus shows a tooltip; click opens the team.
function TeamChart({ groups }: { groups: GroupStats[] }) {
    const { t } = useText();
    const fmt = useFormat();
    const navigate = useNavigate();
    const [asTable, setAsTable] = useState(false);
    const [tip, setTip] = useState<{ group: GroupStats; x: number; y: number } | null>(null);
    const boxRef = useRef<HTMLDivElement>(null);
    const max = Math.max(1, ...groups.map((g) => g.total));

    function showTip(group: GroupStats, clientX: number, clientY: number) {
        const box = boxRef.current?.getBoundingClientRect();
        if (box) setTip({ group, x: clientX - box.left, y: clientY - box.top });
    }

    return (
        <Card>
            <CardHeader className="flex-row flex-wrap items-start justify-between gap-3">
                <div className="grid gap-1.5">
                    <CardTitle>{t("dash.perTeam")}</CardTitle>
                    <CardDescription>{t("dash.perTeamSub")}</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => setAsTable((v) => !v)}>
                    {asTable ? <BarChart3 /> : <Rows3 />}
                    {asTable ? t("dash.showChart") : t("dash.showTable")}
                </Button>
            </CardHeader>
            <CardContent>
                {asTable ? (
                    <table className="w-full text-sm">
                        <thead className="border-b text-muted-foreground">
                            <tr>
                                {tableColumns.map((k) => (
                                    <th key={k} className="py-2 text-start font-medium">
                                        {t(k)}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {groups.map((g) => (
                                <tr key={g._id} className="border-b last:border-0">
                                    <td className="py-2 font-medium">{g.name}</td>
                                    <td className="py-2 tabular-nums">{g.upcoming}</td>
                                    <td className="py-2 tabular-nums">{g.past}</td>
                                    <td className="py-2 tabular-nums">{g.total}</td>
                                    <td className="py-2 tabular-nums">{fmt.durationFromMinutes(g.minutes)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div ref={boxRef} className="relative grid gap-4" onMouseLeave={() => setTip(null)}>
                        <div className="flex gap-4 text-sm text-muted-foreground">
                            <Legend color={UPCOMING} label={t("dash.upcoming")} />
                            <Legend color={PAST} label={t("dash.past")} />
                        </div>

                        {groups.map((g) => (
                            <button
                                key={g._id}
                                type="button"
                                className="group grid cursor-pointer gap-1.5 rounded-md p-1 text-start outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                aria-label={`${t("dash.openTeam", { team: g.name })}: ${t("meetings.upcomingCount", { n: g.upcoming })}, ${t("meetings.pastCount", { n: g.past })}`}
                                onClick={() => navigate(`/meetings?group=${g._id}`)}
                                onMouseMove={(e) => showTip(g, e.clientX, e.clientY)}
                                onFocus={(e) => {
                                    const r = e.currentTarget.getBoundingClientRect();
                                    showTip(g, r.left + r.width / 2, r.top);
                                }}
                                onBlur={() => setTip(null)}
                            >
                                <div className="flex items-baseline justify-between gap-2 text-sm">
                                    <span className="font-medium group-hover:text-primary">{g.name}</span>
                                    <span className="tabular-nums text-muted-foreground">
                                        {t("meetings.upcomingCount", { n: g.upcoming })} · {t("meetings.pastCount", { n: g.past })}
                                    </span>
                                </div>
                                {/* 2px surface gap between segments; rounded data ends */}
                                <div className="flex h-5 gap-0.5 rounded bg-secondary/70">
                                    {g.upcoming > 0 && (
                                        <span className="rounded" style={{ width: `${(g.upcoming / max) * 100}%`, background: UPCOMING }} />
                                    )}
                                    {g.past > 0 && <span className="rounded" style={{ width: `${(g.past / max) * 100}%`, background: PAST }} />}
                                </div>
                            </button>
                        ))}

                        {tip && (
                            <div
                                role="tooltip"
                                className="pointer-events-none absolute z-10 grid min-w-44 -translate-x-1/2 -translate-y-full gap-1 rounded-md border bg-card px-3 py-2 text-xs shadow-md"
                                style={{ left: tip.x, top: tip.y - 10 }}
                            >
                                <span className="font-semibold text-foreground">{tip.group.name}</span>
                                <TipRow color={UPCOMING} label={t("dash.upcoming")} value={tip.group.upcoming} />
                                <TipRow color={PAST} label={t("dash.past")} value={tip.group.past} />
                                <span className="text-muted-foreground">
                                    {t("dash.bookedTime")}: <span className="text-foreground">{fmt.durationFromMinutes(tip.group.minutes)}</span>
                                </span>
                            </div>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

function Legend({ color, label }: { color: string; label: string }) {
    return (
        <span className="flex items-center gap-1.5">
            <span className="size-3 rounded-sm" style={{ background: color }} />
            {label}
        </span>
    );
}

function TipRow({ color, label, value }: { color: string; label: string; value: number }) {
    return (
        <span className="flex items-center justify-between gap-4 text-muted-foreground">
            <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm" style={{ background: color }} />
                {label}
            </span>
            <span className="font-semibold tabular-nums text-foreground">{value}</span>
        </span>
    );
}
