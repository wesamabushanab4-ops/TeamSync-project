import { CheckCircle2, Clock } from "lucide-react";
import { useText } from "@/text/text";
import { Badge } from "@/components/ui/badge";

// Upcoming = orange, done = green (icon + label so color is never the only cue).
export function MeetingStatus({ upcoming }: { upcoming: boolean }) {
    const { t } = useText();
    return (
        <Badge className={upcoming ? "bg-orange-100 text-orange-700" : "bg-green-100 text-green-700"}>
            {upcoming ? <Clock /> : <CheckCircle2 />}
            {upcoming ? t("meeting.upcoming") : t("meeting.done")}
        </Badge>
    );
}

export function DurationPill({ upcoming, children }: { upcoming: boolean; children: string }) {
    const { t } = useText();
    return (
        <span
            className={
                "inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-bold text-white " +
                (upcoming ? "bg-orange-500" : "bg-green-600")
            }
            title={t("meeting.duration")}
        >
            <Clock className="size-4" />
            {children}
        </span>
    );
}
