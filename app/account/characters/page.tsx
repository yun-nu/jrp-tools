import CharacterDialog from "@/app/_components/CharacterDialog";
import { Metadata } from "next";
import CharacterList from "../../_components/CharacterList";

export const metadata: Metadata = {
  title: "Character list - JRP Tools",
};

export default function Page() {
  return (
    <section className="flex flex-col gap-8 w-full max-w-[1080px]">
      <div className="flex flex-col xs:flex-row gap-4 xs:items-end justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-semibold tracking-tight">Characters</h1>
          <p className="text-sm text-muted-foreground">
            Your muses and their thread trackers.
          </p>
        </div>
        <CharacterDialog mode="add" />
      </div>

      <CharacterList />
    </section>
  );
}
