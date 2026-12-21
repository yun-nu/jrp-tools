"use client";

import Link from "next/link";
import { PiSignInBold } from "react-icons/pi";
import { useAuth } from "../_providers/AuthProvider";
import { Button } from "./ui/Button";
import { Skeleton } from "./ui/Skeleton";

// Signed-in users find their email and Sign out in the sidebar's account menu
export default function HeaderUser() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <Skeleton className="h-8 w-20" />;

  if (user) return null;

  return (
    <Button asChild size="sm" className="font-semibold">
      <Link href="/login" prefetch={false}>
        <PiSignInBold /> Log in
      </Link>
    </Button>
  );
}
