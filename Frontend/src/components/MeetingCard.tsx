import { CalendarDays, Clock, DoorOpen } from "lucide-react";
import type { Meeting } from "@/types";
import { isFuture } from "@/lib/date";
import { cn } from "@/lib/utils";
import { useText } from "@/text/text";
import { useFormat } from "@/text/useFormat";
import { Card } from "@/components/ui/card";
import { DurationPill, MeetingStatus } from "./MeetingStatus";
import { MeetingActions } from "./MeetingActions";

interface Props {
    meeting: Meeting;
    onDelete: (meeting: Meeting) => void;
}

// Future meetings are orange, past meetings are green.
export function MeetingCard({ meeting, onDelete }: Props) {
    const { t } = useText();
    const fmt = useFormat();
    const upcoming = isFuture(meeting.start);

    return (
        <Card
            className={cn(
                "flex flex-col overflow-hidden border-t-4 transition-shadow hover:shadow-md",
                upcoming ? "border-t-orange-500 bg-orange-50/60" : "border-t-green-600 bg-green-50/60"
            )}
        >
            <div className="flex items-start justify-between gap-3 p-5 pb-3">
                <h3 className="font-semibold leading-snug">{meeting.description}</h3>
                <MeetingStatus upcoming={upcoming} />
            </div>

            <dl className="grid gap-2 px-5 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                    <CalendarDays className="size-4" />
                    <dt className="sr-only">{t("meeting.date")}</dt>
                    <dd>{fmt.date(meeting.start)}</dd>
                </div>
                <div className="flex items-center gap-2">
                    <Clock className="size-4" />
                    <dt className="sr-only">{t("meeting.time")}</dt>
                    <dd>{fmt.timeRange(meeting.start, meeting.end)}</dd>
                </div>
                <div className="flex items-center gap-2">
                    <DoorOpen className="size-4" />
                    <dt className="sr-only">{t("meeting.room")}</dt>
                    <dd>{meeting.room}</dd>
                </div>
            </dl>

            <div className="mt-auto flex items-center justify-between gap-2 p-5 pt-4">
                <DurationPill upcoming={upcoming}>{fmt.duration(meeting.start, meeting.end)}</DurationPill>
                <MeetingActions meeting={meeting} onDelete={onDelete} />
            </div>
        </Card>
    );
}
