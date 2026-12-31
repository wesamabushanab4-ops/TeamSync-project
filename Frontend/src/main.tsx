import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import "./index.css";
import { Layout } from "@/components/Layout";
import { HomePage } from "@/pages/HomePage";
import { AboutPage } from "@/pages/AboutPage";
import { MeetingsPage } from "@/pages/MeetingsPage";
import { AddMeetingPage } from "@/pages/AddMeetingPage";
import { EditMeetingPage } from "@/pages/EditMeetingPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { buttonVariants } from "@/components/ui/button";
import { useText } from "@/text/text";

function NotFound() {
    const { t } = useText();
    return (
        <div className="grid place-items-center gap-4 py-24 text-center">
            <h1 className="text-5xl font-extrabold text-primary">404</h1>
            <p className="text-muted-foreground">{t("notFound.text")}</p>
            <Link to="/" className={buttonVariants()}>{t("notFound.back")}</Link>
        </div>
    );
}

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <BrowserRouter>
            <Routes>
                <Route element={<Layout />}>
                    <Route index element={<HomePage />} />
                    <Route path="dashboard" element={<DashboardPage />} />
                    <Route path="about" element={<AboutPage />} />
                    <Route path="meetings" element={<MeetingsPage />} />
                    <Route path="meetings/new" element={<AddMeetingPage />} />
                    <Route path="meetings/:id/edit" element={<EditMeetingPage />} />
                    <Route path="*" element={<NotFound />} />
                </Route>
            </Routes>
        </BrowserRouter>
    </StrictMode>
);
