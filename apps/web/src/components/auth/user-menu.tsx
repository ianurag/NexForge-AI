"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { useAuth, usePermissions } from "@/lib/auth/context";

type MenuItem = {
  label: string;
  href: string;
  icon: string;
  /** Only render when the predicate passes. */
  visible?: () => boolean;
};

const menuItems: MenuItem[] = [
  { label: "My Profile", href: "/profile", icon: "user" },
  { label: "Account Settings", href: "/profile?tab=account", icon: "settings" },
  { label: "Preferences", href: "/profile?tab=preferences", icon: "sliders" },
  { label: "Security & Sessions", href: "/profile?tab=security", icon: "shield-check" },
  {
    label: "Admin Console",
    href: "/admin",
    icon: "shield",
    visible: () => true,
  },
];

/**
 * Avatar with photograph and initials fallback.
 * The image is loaded from the asset structure; if it fails we render initials
 * so the header never shows a broken image.
 */
export function UserAvatar({
  size = 28,
  initials,
  name,
  avatarUrl,
  className,
}: {
  size?: number;
  initials: string;
  name: string;
  avatarUrl: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !avatarUrl) {
    return (
      <span
        aria-hidden
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand to-accent font-semibold text-white ring-1 ring-line-strong",
          className,
        )}
        style={{
          width: size,
          height: size,
          fontSize: Math.max(9, Math.round(size * 0.36)),
        }}
      >
        {initials}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- avatar is a fixed local asset
    <img
      src={avatarUrl}
      alt={name}
      width={size}
      height={size}
      onError={() => setFailed(true)}
      className={cn(
        "shrink-0 rounded-full object-cover ring-1 ring-line-strong",
        className,
      )}
      style={{ width: size, height: size }}
    />
  );
}

export function UserMenu() {
  const { user, logout } = useAuth();
  const { canAccessAdmin } = usePermissions();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const items = menuItems.filter(
    (item) => !item.visible || (item.label === "Admin Console" ? canAccessAdmin : item.visible()),
  );

  useEffect(() => {
    if (!open) return;

    function onPointer(event: MouseEvent) {
      if (!wrapRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setActiveIndex(-1);
    }
  }, [open]);

  if (!user) return null;

  function handleMenuKey(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const next =
        (activeIndex + direction + items.length) % items.length;
      setActiveIndex(next);
      itemRefs.current[next]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(0);
      itemRefs.current[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      setActiveIndex(items.length - 1);
      itemRefs.current[items.length - 1]?.focus();
    }
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setOpen(true);
            requestAnimationFrame(() => itemRefs.current[0]?.focus());
          }
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${user.fullName} — account menu`}
        className={cn(
          "ml-1 flex h-7 w-7 items-center justify-center overflow-hidden rounded-full transition-shadow",
          open
            ? "ring-2 ring-brand ring-offset-2 ring-offset-surface"
            : "ring-1 ring-line-strong hover:ring-brand/60",
        )}
      >
        <UserAvatar
          size={28}
          initials={user.initials}
          name={user.fullName}
          avatarUrl={user.avatarUrl}
        />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Account menu"
          onKeyDown={handleMenuKey}
          className="absolute right-0 top-[calc(100%+10px)] z-50 w-[268px] origin-top-right animate-fade-up overflow-hidden rounded-xl border border-line-strong bg-overlay shadow-pop"
        >
          <div className="flex items-start gap-2.5 border-b border-line px-3.5 py-3">
            <UserAvatar
              size={40}
              initials={user.initials}
              name={user.fullName}
              avatarUrl={user.avatarUrl}
            />
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-semibold text-ink">{user.fullName}</p>
              <p className="truncate text-[10.5px] text-subtle">{user.email}</p>
              <p className="mt-0.5 inline-flex items-center gap-1 rounded border border-brand/25 bg-brand-soft px-1.5 py-[1px] text-[9px] font-medium text-brand">
                <Icon name="shield-check" className="h-2.5 w-2.5" />
                {user.role}
              </p>
            </div>
          </div>

          <div className="p-1">
            {items.map((item, index) => (
              <Link
                key={item.label}
                href={item.href}
                ref={(node) => {
                  itemRefs.current[index] = node;
                }}
                role="menuitem"
                tabIndex={-1}
                onClick={() => setOpen(false)}
                onFocus={() => setActiveIndex(index)}
                className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[11.5px] text-muted transition-colors hover:bg-elevated hover:text-ink focus:bg-elevated focus:text-ink focus:outline-none"
              >
                <Icon name={item.icon} className="h-3.5 w-3.5 shrink-0 text-subtle" />
                {item.label}
              </Link>
            ))}
          </div>

          <div className="border-t border-line p-1">
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={async () => {
                setOpen(false);
                await logout("manual");
                window.location.assign("/login?reason=logout");
              }}
              className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[11.5px] font-medium text-danger transition-colors hover:bg-danger-soft focus:bg-danger-soft focus:outline-none"
            >
              <Icon name="logout" className="h-3.5 w-3.5 shrink-0" />
              Logout
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
