import { IconType } from "react-icons/lib";
import { LuFileClock } from "react-icons/lu";
import { TbInfoSquare } from "react-icons/tb";

export type NavLink = {
  url: string;
  icon: IconType;
  title: string;
};

export const commonLinks = [
  {
    url: "/about",
    icon: TbInfoSquare,
    title: "About",
  },
  {
    url: "/updates",
    icon: LuFileClock,
    title: "Updates",
  },
];

// Characters have their own sidebar group; Settings and Help & feedback live
// in the Account menu at the foot of the sidebar
