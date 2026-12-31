import { NavLink, Outlet } from "react-router-dom";
import { CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";
import { useText } from "@/text/text";
import type { TextKey } from "@/text/text";

const links: { to: string; label: TextKey }[] = [
    { to: "/", label: "nav.home" },
    { to: "/dashboard", label: "nav.dashboard" },
    { to: "/meetings", label: "nav.meetings" },
    { to: "/meetings/new", label: "nav.add" },
    { to: "/about", label: "nav.about" },
];

export function Layout() {
    const { t } = useText();

    return (
        <div className="flex min-h-screen flex-col">
            <header className="sticky top-0 z-10 border-b bg-card/80 backdrop-blur">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
                    <NavLink to="/" className="flex items-center gap-2 text-lg font-bold">
                        <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
                            <CalendarDays className="size-4" />
                        </span>
                        {t("app.name")}
                    </NavLink>
                    <nav className="flex flex-wrap gap-1">
                        {links.map((l) => (
                            <NavLink
                                key={l.to}
                                to={l.to}
                                end
                                className={({ isActive }) =>
                                    cn(
                                        "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                                        isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                                    )
                                }
                            >
                                {t(l.label)}
                            </NavLink>
                        ))}
                    </nav>
                </div>
            </header>

            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
                <Outlet />
            </main>

            <footer className="border-t py-6 text-center text-sm text-muted-foreground">
                {t("footer")} · {new Date().getFullYear()}
            </footer>
        </div>
    );
}
