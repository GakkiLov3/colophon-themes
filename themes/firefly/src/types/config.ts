export type { AnalyticsConfig } from "./analyticsConfig";
export type { AnnouncementConfig } from "./announcementConfig";
export type {
	BackgroundWallpaperConfig,
	FullscreenWallpaperLayout,
} from "./backgroundWallpaper";
export type { CoverImageConfig } from "./coverImageConfig";
export type { DisplaySettingsConfig } from "./displaySettingsConfig";
export type { SakuraConfig } from "./effectsConfig";

export type {
	ExpressiveCodeConfig,
	PluginCollapsibleConfig,
	PluginLanguageBadgeConfig,
} from "./expressiveCodeConfig";
export type { FontSelectionConfig } from "./fontConfig";
export type { MermaidConfig } from "./mermaidConfig";
export type {
	NavBarConfig,
	NavBarLink,
} from "./navBarConfig";
export type { PlantUMLConfig } from "./plantumlConfig";
export type { ProfileConfig } from "./profileConfig";
export type {
	AdConfig,
	CalendarConfig,
	MobileBottomComponentConfig,
	SidebarLayoutConfig,
	WidgetComponentConfig,
	WidgetComponentType,
	WidgetSpecificConfig,
} from "./sidebarConfig";
export type {
	Favicon,
	LIGHT_DARK_MODE,
	SiteConfig,
	WALLPAPER_MODE,
} from "./siteConfig";

// 响应式图像布局类型
export type ResponsiveImageLayout = "constrained" | "full-width" | "none";

// 图像格式类型
export type ImageFormat = "avif" | "webp" | "png" | "jpg" | "jpeg" | "gif";
