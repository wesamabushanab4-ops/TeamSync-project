import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import type { MeetingInput } from "@/types";
import { api } from "@/services/api";
import { toLocalInput } from "@/lib/date";
import { useText } from "@/text/text";
import { useFormat } from "@/text/useFormat";
import { MeetingForm } from "@/components/MeetingForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function EditMeetingPage() {
    const { t } = useText();
    const fmt = useFormat();
    const { id = "" } = useParams();
    const navigate = useNavigate();
    const [initial, setInitial] = useState<MeetingInput | null>(null);
    const [error, setError] = useState<unknown>(null);

    useEffect(() => {
        api.getMeeting(id)
            .then((m) =>
                setInitial({
                    groupId: m.groupId._id,
                    start: toLocalInput(m.start),
                    end: toLocalInput(m.end),
                    description: m.description,
                    room: m.room,
                })
            )
            .catch(setError);
    }, [id]);

    async function update(meeting: MeetingInput) {
        await api.updateMeeting(id, meeting);
        navigate(`/meetings?group=${meeting.groupId}`);
    }

    return (
        <Card className="mx-auto max-w-2xl">
            <CardHeader>
                <CardTitle className="text-2xl">{t("form.editTitle")}</CardTitle>
                <CardDescription>{t("form.editDesc")}</CardDescription>
            </CardHeader>
            <CardContent>
                {error !== null ? (
                    <p role="alert" className="text-destructive">
                        {fmt.apiError(error)}
                    </p>
                ) : !initial ? (
                    <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" />
                ) : (
                    <MeetingForm initial={initial} allowPastStart submitLabel={t("form.save")} onSubmit={update} onCancel={() => navigate(-1)} />
                )}
            </CardContent>
        </Card>
    );
}
