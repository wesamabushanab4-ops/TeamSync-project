import type { Meeting } from "@/types";
import { isFuture } from "@/lib/date";
import { cn } from "@/lib/utils";
import { useText } from "@/text/text";
import { useFormat } from "@/text/useFormat";
import { DurationPill, MeetingStatus } from "./MeetingStatus";
import { MeetingActions } from "./MeetingActions";

interface Props {
    meetings: Meeting[];
    onDelete: (meeting: Meeting) => void;
}

export function MeetingsTable({ meetings, onDelete }: Props) {
    const { t } = useText();
    const fmt = useFormat();
    const th = "px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide text-muted-foreground";

    return (
        <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
            <table className="w-full min-w-[720px] text-sm">
                <thead className="border-b bg-secondary/60">
                    <tr>
                        <th className={th}>{t("meeting.status")}</th>
                        <th className={th}>{t("meeting.description")}</th>
                        <th className={th}>{t("meeting.date")}</th>
                        <th className={th}>{t("meeting.time")}</th>
                        <th className={th}>{t("meeting.duration")}</th>
                        <th className={th}>{t("meeting.room")}</th>
                        <th className={th}>
                            <span className="sr-only">{t("meeting.actions")}</span>
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {meetings.map((m) => {
                        const upcoming = isFuture(m.start);
                        return (
                            <tr
                                key={m._id}
                                className={cn(
                                    "border-b border-s-4 last:border-b-0",
                                    upcoming ? "border-s-orange-500 bg-orange-50/50" : "border-s-green-600 bg-green-50/50"
                                )}
                            >
                                <td className="px-4 py-3">
                                    <MeetingStatus upcoming={upcoming} />
                                </td>
                                <td className="px-4 py-3 font-medium">{m.description}</td>
                                <td className="whitespace-nowrap px-4 py-3">{fmt.date(m.start)}</td>
                                <td className="whitespace-nowrap px-4 py-3">{fmt.timeRange(m.start, m.end)}</td>
                                <td className="px-4 py-3">
                                    <DurationPill upcoming={upcoming}>{fmt.duration(m.start, m.end)}</DurationPill>
                                </td>
                                <td className="px-4 py-3">{m.room}</td>
                                <td className="px-4 py-2">
                                    <MeetingActions meeting={m} onDelete={onDelete} />
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
