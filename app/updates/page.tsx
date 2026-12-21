import { Metadata } from "next";
import Updates from "../_components/Updates";
import { getUpdates } from "../_lib/updates";

export const metadata: Metadata = {
  title: "Updates - JRP Tools",
  description: "JRP Tools Changelog",
};

export default function Page() {
  return <Updates updates={getUpdates()} />;
}
