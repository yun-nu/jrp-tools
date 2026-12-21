import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found - JRP Tools",
};

export default function NotFound() {
  return (
    <div className="grid place-content-center self-center my-auto">
      <h1 className="text-2xl">... Whoah! 😱</h1>
      You&apos;ve stumbled upon the dreaded 404 error: page not found.
    </div>
  );
}
