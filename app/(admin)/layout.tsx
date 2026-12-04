import { AuthGate } from "@/components/auth/auth-get"
import { AppSidebar } from "@/components/common/sidebar"
import { ThemeProvider } from "@/components/theme-provider"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { cookies } from "next/headers"
import type React from "react"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieStore = await cookies()
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true"
  return (
    <AuthGate>
      <ThemeProvider>
        <SidebarProvider defaultOpen={defaultOpen} className="flex">
          <AppSidebar />

          <div className="min-h-screen flex-1 flex-col">
            {/* Main Content */}
            <main className="flex-1 overflow-auto">
              <div className="container mx-auto p-4 md:p-6">
                <div className="mb-2 md:hidden">
                  <SidebarTrigger className="size-9" />
                </div>
                {children}
              </div>
            </main>
          </div>
        </SidebarProvider>
      </ThemeProvider>
    </AuthGate>
  )
}
