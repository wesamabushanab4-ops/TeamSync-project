import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck, Clock, Users } from "lucide-react";
import { useText } from "@/text/text";
import type { TextKey } from "@/text/text";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const features: { icon: typeof Users; title: TextKey; text: TextKey }[] = [
    { icon: Users, title: "home.f1.title", text: "home.f1.text" },
    { icon: CalendarCheck, title: "home.f2.title", text: "home.f2.text" },
    { icon: Clock, title: "home.f3.title", text: "home.f3.text" },
];

export function HomePage() {
    const { t } = useText();

    return (
        <div className="grid gap-12">
            <section className="grid items-center gap-10 md:grid-cols-2">
                <div className="grid gap-5">
                    <span className="w-fit rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{t("home.badge")}</span>
                    <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
                        {t("home.title")} <span className="text-primary">{t("home.titleHighlight")}</span>.
                    </h1>
                    <p className="text-lg leading-relaxed text-muted-foreground">{t("home.intro")}</p>
                    <div className="flex flex-wrap gap-3">
                        <Link to="/meetings" className={buttonVariants({ size: "lg" })}>
                            {t("home.viewMeetings")} <ArrowRight />
                        </Link>
                        <Link to="/meetings/new" className={buttonVariants({ size: "lg", variant: "outline" })}>
                            {t("home.schedule")}
                        </Link>
                    </div>
                </div>
                <img src="/hero.svg" alt={t("home.imgAlt")} className="w-full rounded-2xl border bg-card shadow-sm" />
            </section>

            <section className="grid gap-4 sm:grid-cols-3">
                {features.map(({ icon: Icon, title, text }) => (
                    <Card key={title}>
                        <CardHeader>
                            <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
                                <Icon className="size-5" />
                            </span>
                            <CardTitle className="mt-2">{t(title)}</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-muted-foreground">{t(text)}</CardContent>
                    </Card>
                ))}
            </section>
        </div>
    );
}
