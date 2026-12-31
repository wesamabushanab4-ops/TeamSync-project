import { useMemo } from "react";
import { isAxiosError } from "axios";
import { hasText, useText } from "./text";

// Date/duration formatting and turning API errors into readable messages.
export function useFormat() {
    const { t, locale } = useText();

    return useMemo(() => {
        const dateFmt = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
        const timeFmt = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" });

        const date = (d: string | Date) => dateFmt.format(new Date(d));
        const time = (d: string | Date) => timeFmt.format(new Date(d));
        const timeRange = (start: string | Date, end: string | Date) => `${time(start)} – ${time(end)}`;

        // "1h 30m"
        const durationFromMinutes = (minutes: number) => {
            const h = Math.floor(minutes / 60);
            const m = minutes % 60;
            return [h && `${h}${t("dur.h")}`, m && `${m}${t("dur.m")}`].filter(Boolean).join(" ") || `0${t("dur.m")}`;
        };
        const duration = (start: string | Date, end: string | Date) =>
            durationFromMinutes(Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60_000));

        const apiError = (err: unknown) => {
            if (!isAxiosError(err)) return t("errors.generic");
            const data = err.response?.data as { code?: string; error?: string; details?: Record<string, string> } | undefined;
            if (!err.response) return t("errors.network");
            if (data?.code === "ROOM_TAKEN" && data.details) {
                const { room, group, start, end } = data.details;
                return t("errors.ROOM_TAKEN", { room, group, date: date(start), time: timeRange(start, end) });
            }
            const key = `errors.${data?.code}`;
            if (hasText(key)) return t(key);
            return data?.error ?? t("errors.generic");
        };

        return { date, time, timeRange, duration, durationFromMinutes, apiError };
    }, [t, locale]);
}
