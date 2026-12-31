import { Code2, Database, Server } from "lucide-react";
import { useText } from "@/text/text";
import type { TextKey } from "@/text/text";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const stack: { icon: typeof Database; title: TextKey; text: TextKey }[] = [
    { icon: Database, title: "about.db.title", text: "about.db.text" },
    { icon: Server, title: "about.be.title", text: "about.be.text" },
    { icon: Code2, title: "about.fe.title", text: "about.fe.text" },
];

export function AboutPage() {
    const { t } = useText();

    return (
        <div className="mx-auto grid max-w-3xl gap-8">
            <section className="grid gap-3">
                <h1 className="text-3xl font-bold tracking-tight">{t("about.title")}</h1>
                <p className="leading-relaxed text-muted-foreground">{t("about.text")}</p>
            </section>

            <section className="grid gap-4 sm:grid-cols-3">
                {stack.map(({ icon: Icon, title, text }) => (
                    <Card key={title}>
                        <CardHeader className="pb-3">
                            <Icon className="size-5 text-primary" />
                            <CardTitle className="text-base">{t(title)}</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-muted-foreground">{t(text)}</CardContent>
                    </Card>
                ))}
            </section>

            <Card>
                <CardHeader className="flex-row items-center gap-4">
                    <span className="grid size-14 shrink-0 place-items-center rounded-full bg-primary text-xl font-bold text-primary-foreground">WG</span>
                    <div className="grid gap-1">
                        <CardTitle>{t("about.devName")}</CardTitle>
                        <CardDescription>{t("about.devRole")}</CardDescription>
                    </div>
                </CardHeader>
                <CardContent className="text-muted-foreground">{t("about.devBio")}</CardContent>
            </Card>
        </div>
    );
}
