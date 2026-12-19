import {
  type NavBarConfig,
  type NavBarSearchConfig,
  NavBarSearchMethod,
} from "../types/navBarConfig";
import { menuLinks, siteBuildLang } from "../site";

const labels: Record<string, Record<string, string>> = {
  zh_CN: { "/": "首页", "/posts/": "文章", "/projects/": "作品", "/notes/": "小笺", "/archive/": "归档", "/tags/": "标签", "/about/": "关于" },
  zh_TW: { "/": "首頁", "/posts/": "文章", "/projects/": "作品", "/notes/": "小箋", "/archive/": "歸檔", "/tags/": "標籤", "/about/": "關於" },
  en: { "/": "Home", "/posts/": "Posts", "/projects/": "Projects", "/notes/": "Notes", "/archive/": "Archive", "/tags/": "Tags", "/about/": "About" },
  ko: { "/": "홈", "/posts/": "글", "/projects/": "작품", "/notes/": "메모", "/archive/": "보관함", "/tags/": "태그", "/about/": "소개" },
};

const dict = labels[siteBuildLang] ?? labels.en;
const icons: Record<string, string> = {
  "/": "material-symbols:home",
  "/posts/": "material-symbols:article",
  "/projects/": "material-symbols:rocket-launch",
  "/notes/": "material-symbols:edit-note",
  "/archive/": "material-symbols:archive",
  "/tags/": "material-symbols:tag",
  "/about/": "material-symbols:person",
};

export const navBarConfig: NavBarConfig = {
  links: menuLinks.map((link) => ({
    name: link.title || dict[link.path] || link.path.replace(/^\/|\/$/g, ""),
    url: link.path,
    icon: icons[link.path],
    external: /^https?:\/\//i.test(link.path),
  })),
};

export const navBarSearchConfig: NavBarSearchConfig = {
  method: NavBarSearchMethod.PageFind,
};
