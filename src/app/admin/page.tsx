import type { Metadata } from "next";
import { isAdminAuthenticated, isAdminConfigured } from "@/lib/auth";
import { getLeads, getServices, getSettings, isServerlessStorage } from "@/lib/storage";
import { AdminDashboard } from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Панель управления — Мастер Хелп",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const configured = isAdminConfigured();
  const authenticated = configured ? await isAdminAuthenticated() : false;
  const serverless = isServerlessStorage();

  if (!authenticated) {
    return (
      <AdminDashboard
        initialAuthenticated={false}
        adminConfigured={configured}
        isServerless={serverless}
        initialServices={[]}
        initialLeads={[]}
        initialSettings={null}
      />
    );
  }

  const [services, leads, settings] = await Promise.all([
    getServices(),
    getLeads(),
    getSettings(),
  ]);

  return (
    <AdminDashboard
      initialAuthenticated
      adminConfigured={configured}
      isServerless={serverless}
      initialServices={services}
      initialLeads={leads}
      initialSettings={settings}
    />
  );
}
