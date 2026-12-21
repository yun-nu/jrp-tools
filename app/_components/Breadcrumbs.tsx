"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import { useCharacters } from "../_hooks/characters/useCharacters";
import { useAuth } from "../_providers/AuthProvider";

type Crumb = { label: string; href?: string };

const PAGE_LABELS: Record<string, string> = {
  "/account/characters": "Characters",
  "/account/settings": "Settings",
  "/about": "About",
  "/updates": "Updates",
  "/login": "Log in",
  "/signup": "Sign up",
};

function getCrumbs(pathname: string): Crumb[] {
  const [, section, page, name] = pathname.split("/");

  // /account/characters/[displayName]
  if (section === "account" && page === "characters" && name)
    return [
      { label: "Characters", href: "/account/characters" },
      { label: decodeURIComponent(name) },
    ];

  // /characters/[displayName], the public page
  if (section === "characters" && page)
    return [{ label: decodeURIComponent(page) }];

  const label = PAGE_LABELS[pathname];
  return label ? [{ label }] : [];
}

export default function Breadcrumbs() {
  const { user } = useAuth();
  const { characters } = useCharacters(user?.id ?? "");

  const crumbs = getCrumbs(usePathname()).map((crumb) => {
    const character = Array.isArray(characters)
      ? characters.find(({ displayName }) => displayName === crumb.label)
      : undefined;
    return character ? { ...crumb, label: character.characterName } : crumb;
  });

  if (!crumbs.length) return null;

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex items-center gap-2 text-sm text-muted-foreground">
        {crumbs.map(({ label, href }, i) => (
          <Fragment key={label}>
            {i > 0 && <li aria-hidden="true">/</li>}
            <li className="truncate">
              {href ? (
                <Link
                  href={href}
                  prefetch={false}
                  className="hover:text-foreground transition-colors"
                >
                  {label}
                </Link>
              ) : (
                <span
                  aria-current="page"
                  className="text-foreground font-medium"
                >
                  {label}
                </span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}
