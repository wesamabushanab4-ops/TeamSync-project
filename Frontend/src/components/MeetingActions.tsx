import { Link } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import type { Meeting } from "@/types";
import { useText } from "@/text/text";
import { Button, buttonVariants } from "@/components/ui/button";

export function MeetingActions({ meeting, onDelete }: { meeting: Meeting; onDelete: (m: Meeting) => void }) {
    const { t } = useText();
    return (
        <div className="flex gap-1">
            <Link to={`/meetings/${meeting._id}/edit`} className={buttonVariants({ variant: "ghost", size: "icon" })} aria-label={t("meeting.edit")} title={t("meeting.edit")}>
                <Pencil />
            </Link>
            <Button
                variant="ghost"
                size="icon"
                className="text-destructive hover:bg-destructive/10"
                onClick={() => onDelete(meeting)}
                aria-label={t("meeting.delete")}
                title={t("meeting.delete")}
            >
                <Trash2 />
            </Button>
        </div>
    );
}
