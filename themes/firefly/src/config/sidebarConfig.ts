import type { SidebarLayoutConfig } from "../types/sidebarConfig";

export const sidebarLayoutConfig: SidebarLayoutConfig = {
  enable: true,
  position: "both",
  tabletSidebar: "left",
  hideSidebarOnPostPage: false,
  leftComponents: [
    { type: "profile", enable: true, position: "top", showOnPostPage: true },
    { type: "tags", enable: true, position: "sticky", showOnPostPage: true, specificConfig: { collapseThreshold: 12 } },
  ],
  rightComponents: [
    { type: "stats", enable: true, position: "top", showOnPostPage: false },
    { type: "calendar", enable: true, showTitle: false, position: "sticky", showOnPostPage: false, specificConfig: { calendar: { showHeatmap: true } } },
    { type: "sidebarToc", enable: true, position: "sticky", showOnPostPage: true, hideOnNonPostPage: true },
  ],
  mobileBottomComponents: [
    { type: "profile", enable: true, showOnPostPage: true },
    { type: "stats", enable: true, showOnPostPage: true },
    { type: "tags", enable: true, showOnPostPage: true, specificConfig: { collapseThreshold: 10 } },
  ],
};
