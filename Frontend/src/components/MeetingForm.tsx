import { useEffect, useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import type { Group, MeetingInput } from "@/types";
import { api } from "@/services/api";
import { useText } from "@/text/text";
import { useFormat } from "@/text/useFormat";
import type { TextKey } from "@/text/text";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Errors = Partial<Record<keyof MeetingInput, TextKey>>;

interface Props {
    initial: MeetingInput;
    // Add mode blocks a start time in the past; edit mode allows it.
    allowPastStart: boolean;
    submitLabel: string;
    onSubmit: (meeting: MeetingInput) => Promise<void>;
    onCancel: () => void;
}

function validate(m: MeetingInput, allowPastStart: boolean): Errors {
    const errors: Errors = {};
    if (!m.groupId) errors.groupId = "err.group";
    if (!m.start) errors.start = "err.start";
    if (!m.end) errors.end = "err.end";
    if (!m.description.trim()) errors.description = "err.description";
    if (!m.room.trim()) errors.room = "err.room";

    const start = new Date(m.start).getTime();
    const end = new Date(m.end).getTime();
    if (m.start && !allowPastStart && start < Date.now()) errors.start = "err.startPast";
    if (m.start && m.end && start >= end) errors.end = "err.order";
    return errors;
}

export function MeetingForm({ initial, allowPastStart, submitLabel, onSubmit, onCancel }: Props) {
    const { t } = useText();
    const fmt = useFormat();
    const [groups, setGroups] = useState<Group[]>([]);
    const [values, setValues] = useState(initial);
    const [errors, setErrors] = useState<Errors>({});
    const [serverError, setServerError] = useState<unknown>(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        api.getGroups().then(setGroups).catch(setServerError);
    }, []);

    const set = (field: keyof MeetingInput) => (e: { target: { value: string } }) => {
        setValues((v) => ({ ...v, [field]: e.target.value }));
        setErrors((er) => ({ ...er, [field]: undefined }));
    };

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        const found = validate(values, allowPastStart);
        setErrors(found);
        if (Object.keys(found).length) return;

        setSubmitting(true);
        setServerError(null);
        try {
            // datetime-local values are local time; send as ISO (UTC) to the server.
            await onSubmit({
                ...values,
                start: new Date(values.start).toISOString(),
                end: new Date(values.end).toISOString(),
            });
        } catch (err) {
            setServerError(err);
            setSubmitting(false);
        }
    }

    const field = (name: keyof MeetingInput) => ({
        id: name,
        name,
        value: values[name],
        onChange: set(name),
        required: true,
        "aria-invalid": !!errors[name],
        "aria-describedby": errors[name] ? `${name}-error` : undefined,
    });

    const error = (name: keyof MeetingInput) => {
        const key = errors[name];
        return (
            key && (
                <p id={`${name}-error`} className="text-sm font-medium text-destructive">
                    {t(key)}
                </p>
            )
        );
    };

    const showDuration = values.start && values.end && new Date(values.start) < new Date(values.end);
    const now = new Date();
    now.setSeconds(0, 0);
    const minStart = allowPastStart ? undefined : new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);

    return (
        <form onSubmit={handleSubmit} noValidate className="grid gap-5">
            {serverError !== null && (
                <div role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                    {fmt.apiError(serverError)}
                </div>
            )}

            <div className="grid gap-2">
                <Label htmlFor="groupId">{t("form.group")}</Label>
                <Select {...field("groupId")}>
                    <option value="" disabled>
                        {t("meetings.selectGroup")}
                    </option>
                    {groups.map((g) => (
                        <option key={g._id} value={g._id}>
                            {g.name}
                        </option>
                    ))}
                </Select>
                {error("groupId")}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="start">{t("form.start")}</Label>
                    <Input type="datetime-local" min={minStart} {...field("start")} />
                    {error("start")}
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="end">{t("form.end")}</Label>
                    <Input type="datetime-local" min={values.start || minStart} {...field("end")} />
                    {error("end")}
                </div>
            </div>
            {showDuration && (
                <p className="-mt-2 text-sm text-muted-foreground">
                    {t("form.duration")} <span className="font-semibold text-foreground">{fmt.duration(values.start, values.end)}</span>
                </p>
            )}

            <div className="grid gap-2">
                <Label htmlFor="description">{t("form.description")}</Label>
                <Textarea placeholder={t("form.descPh")} maxLength={1000} {...field("description")} />
                {error("description")}
            </div>

            <div className="grid gap-2">
                <Label htmlFor="room">{t("form.room")}</Label>
                <Input placeholder={t("form.roomPh")} list="rooms" maxLength={100} {...field("room")} />
                <datalist id="rooms">
                    {["Blue Room", "Green Room", "New York Room", "Tel Aviv Room", "Large Board Room"].map((r) => (
                        <option key={r} value={r} />
                    ))}
                </datalist>
                {error("room")}
            </div>

            <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={onCancel}>
                    {t("form.cancel")}
                </Button>
                <Button type="submit" disabled={submitting}>
                    {submitting && <Loader2 className="animate-spin" />}
                    {submitLabel}
                </Button>
            </div>
        </form>
    );
}
