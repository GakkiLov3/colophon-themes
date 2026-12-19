import type { ProfileConfig } from "../types/profileConfig";
import { profileData } from "../site";
import { isSafeLink } from "../_colophon/social";

export function socialIconName(name: string, url: string): string {
  const key = `${name} ${url}`.toLowerCase();
  if (key.includes("github")) return "fa7-brands:github";
  if (key.includes("bilibili")) return "fa7-brands:bilibili";
  if (key.includes("twitter") || key.includes("x.com")) return "fa7-brands:x-twitter";
  if (key.includes("mail") || key.includes("email") || key.includes("@")) return "fa7-solid:envelope";
  if (key.includes("rss")) return "fa7-solid:rss";
  return "fa7-solid:link";
}

const links = (Array.isArray(profileData.social) ? profileData.social : [])
  .filter((item: any) => item && typeof item.name === "string" && typeof item.url === "string" && item.url.trim() && isSafeLink(item.url.trim()))
  .map((item: any) => ({
    name: item.name.trim(),
    url: item.url.trim(),
    icon: socialIconName(item.name, item.url),
    showName: false,
  }));

export const profileConfig: ProfileConfig = {
  avatar: profileData.avatar || "",
  name: profileData.name || "",
  bio: profileData.bio || profileData.tagline || "",
  links,
};
