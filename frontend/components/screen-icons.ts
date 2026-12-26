import {
  IconAddressBook,
  IconBuildingStore,
  IconCalendar,
  IconChartBar,
  IconChecklist,
  IconLayoutDashboard,
  IconPencil,
  IconSearch,
  IconSettings,
  IconSpeakerphone,
  IconTargetArrow,
} from "@tabler/icons-react";
import type { ScreenSlug } from "@/lib/screens";

export const screenIcons: Record<ScreenSlug, typeof IconSearch> = {
  "": IconLayoutDashboard,
  profile: IconBuildingStore,
  research: IconSearch,
  strategy: IconTargetArrow,
  content: IconPencil,
  calendar: IconCalendar,
  approvals: IconChecklist,
  campaigns: IconSpeakerphone,
  leads: IconAddressBook,
  analytics: IconChartBar,
  settings: IconSettings,
};
