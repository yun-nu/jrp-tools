import Breadcrumbs from "./Breadcrumbs";
import HeaderUser from "./HeaderUser";
import { TooltipWrapper } from "./TooltipWrappers";
import { ModeToggle } from "./ui/ModeToggle";
import { Separator } from "./ui/Separator";
import { SidebarTrigger } from "./ui/Sidebar";

export default async function Header() {
  return (
    <nav className="sticky top-0 z-10 px-4 sm:px-6 h-16 border-b-2 flex items-center bg-background gap-4">
      <TooltipWrapper text="Toggle sidebar">
        <SidebarTrigger variant={"secondary"} />
      </TooltipWrapper>

      <Breadcrumbs />

      <div className="flex gap-4 ml-auto items-center">
        <HeaderUser />
        <Separator orientation="vertical" className="w-[1px] h-[40px]" />
        <ModeToggle />
      </div>
    </nav>
  );
}
