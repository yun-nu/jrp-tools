import { redirect } from "next/navigation";

// Contact moved into Settings as "Help & feedback"; keeps old links and bookmarks working
export default function Page() {
  redirect("/account/settings#help");
}
