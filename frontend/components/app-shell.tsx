"use client";

import { IconSelector } from "@tabler/icons-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/app/login/actions";
import { screenIcons } from "@/components/screen-icons";
import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import type { Business } from "@/lib/businesses";
import { screens } from "@/lib/screens";

const groups = [...new Set(screens.map((screen) => screen.group))];

type Props = { businessId: string; businesses: Business[]; children: React.ReactNode };

export function AppShell({ businessId, businesses, children }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false); // phone drawer
  const base = `/b/${businessId}`;
  const business = businesses.find((item) => item.id === businessId)!;

  return (
    <div className="flex h-dvh flex-col md:flex-row">
      <Sidebar animate={false} open={menuOpen} setOpen={setMenuOpen}>
        <SidebarBody>
          <div className="mt-10 md:mt-0">
            <p className="px-2 text-sm font-semibold tracking-tight">Marketing OS</p>
            <label className="relative mt-4 block">
              <span className="sr-only">Business</span>
              <select
                className="w-full appearance-none rounded-md border bg-background py-1.5 pr-8 pl-2 text-[13px] text-foreground"
                value={businessId}
                onChange={(event) => {
                  setMenuOpen(false);
                  router.push(pathname.replace(base, `/b/${event.target.value}`));
                }}
              >
                {businesses.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
              <IconSelector aria-hidden className="pointer-events-none absolute top-1/2 right-2 size-4 -translate-y-1/2 text-muted-foreground" />
            </label>
            <Link href="/businesses" className="mt-2 block px-2 text-xs text-muted-foreground hover:text-foreground">
              Manage businesses
            </Link>
          </div>
          <nav aria-label="Main" className="mt-6 flex flex-1 flex-col gap-5">
            {groups.map((group) => (
              // Settings has no group and sits at the bottom.
              <div key={group} className={group ? undefined : "mt-auto"}>
                {group && <p className="px-2 pb-1 text-xs text-muted-foreground">{group}</p>}
                {screens
                  .filter((screen) => screen.group === group)
                  .map(({ slug, label }) => {
                    const href = slug ? `${base}/${slug}` : base;
                    const Icon = screenIcons[slug];
                    return (
                      <SidebarLink
                        key={slug}
                        active={pathname === href}
                        className="rounded-md px-2 text-muted-foreground hover:text-foreground aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-medium aria-[current=page]:text-foreground aria-[current=page]:[&>svg]:text-brand"
                        link={{ href, label, icon: <Icon aria-hidden className="size-4 shrink-0" stroke={1.6} /> }}
                      />
                    );
                  })}
              </div>
            ))}
          </nav>
          <form action={signOut}>
            <button type="submit" className="w-full rounded-md px-2 py-2 text-left text-sm text-muted-foreground hover:text-foreground">
              Sign out
            </button>
          </form>
        </SidebarBody>
      </Sidebar>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex h-11 shrink-0 items-center justify-between gap-3 border-b px-4 md:px-10">
          <p className="truncate text-[13px] text-muted-foreground">{business.name}</p>
        </header>
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-5xl px-4 py-8 md:px-10 md:py-10">{children}</div>
        </main>
      </div>
    </div>
  );
}
