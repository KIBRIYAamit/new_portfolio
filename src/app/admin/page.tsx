import type { Metadata } from "next";
import { isAdminAuthenticated, isAdminConfigured } from "@/lib/adminAuth";
import {
  getContactMessages,
  getCustomProjects,
  getCustomTechnologies,
} from "@/lib/portfolioData";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner Studio | Kibriya Amit",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    return <AdminLogin configured={isAdminConfigured()} />;
  }

  const [projects, technologies, messages] = await Promise.all([
    getCustomProjects(),
    getCustomTechnologies(),
    getContactMessages(),
  ]);

  return (
    <AdminDashboard
      initialProjects={projects}
      initialTechnologies={technologies}
      initialMessages={messages}
      dbConfigured={Boolean(process.env.MONGODB_URI?.trim())}
    />
  );
}
