"use client"

import {
  ArrowRightLeft,
  AudioWaveform,
  BadgeDollarSign,
  BanknoteArrowDown,
  BookAudio,
  BriefcaseBusiness,
  CirclePercent,
  GalleryVerticalEnd,
  PackageSearch,
  School2,
  ShoppingBag,
  ShieldCheck,
  ShieldPlus,
  Users,
} from "lucide-react"
import * as React from "react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { TeamSwitcher } from "./brand-switcher"
import { NavMain } from "./nav-menu"

// This is sample data.
const data = {
  teams: [
    {
      name: "Banasree",
      logo: AudioWaveform,
      plan: "Startup",
    },
  ],

  navMain: [
    {
      title: "অর্ডার",
      url: "/admin/orders",
      icon: ShoppingBag,
    },
    {
      title: "পণ্য",
      url: "/admin/products",
      icon: PackageSearch,
      items: [
        {
          title: "নতুন পণ্য যোগ করুন",
          url: "/admin/products/new",
        },
      ],
    },
    {
      title: "হিরো ব্যানার",
      url: "/admin/hero",
      icon: GalleryVerticalEnd,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { isMobile } = useSidebar()

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      {!isMobile && (
        <SidebarFooter>
          <SidebarTrigger className="ml-auto cursor-pointer" />
        </SidebarFooter>
      )}
      <SidebarRail />
    </Sidebar>
  )
}
