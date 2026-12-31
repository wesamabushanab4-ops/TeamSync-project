import { useNavigate, useSearchParams } from "react-router-dom";
import type { MeetingInput } from "@/types";
import { api } from "@/services/api";
import { useText } from "@/text/text";
import { MeetingForm } from "@/components/MeetingForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function AddMeetingPage() {
    const { t } = useText();
    const navigate = useNavigate();
    const [params] = useSearchParams();

    async function add(meeting: MeetingInput) {
        await api.addMeeting(meeting);
        navigate(`/meetings?group=${meeting.groupId}`);
    }

    return (
        <Card className="mx-auto max-w-2xl">
            <CardHeader>
                <CardTitle className="text-2xl">{t("form.addTitle")}</CardTitle>
                <CardDescription>{t("form.addDesc")}</CardDescription>
            </CardHeader>
            <CardContent>
                <MeetingForm
                    initial={{ groupId: params.get("group") ?? "", start: "", end: "", description: "", room: "" }}
                    allowPastStart={false}
                    submitLabel={t("form.add")}
                    onSubmit={add}
                    onCancel={() => navigate(-1)}
                />
            </CardContent>
        </Card>
    );
}
