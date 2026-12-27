import { useNavigate } from "@tanstack/react-router";
import { ChevronDown, LogOut } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { useTranslation } from "react-i18next";
import useLogout from "@/hooks/mutations/use-logout";
import useMe from "@/hooks/queries/use-me";
import { cn } from "@/lib/cn";

/** The account menu, with "Salir" inside: on a phone a button with the person's initial, from 768px their first name */
function AccountMenu({ className }: { className?: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: user } = useMe();
  const logout = useLogout();
  if (!user) return null;

  const firstName = user.displayName.trim().split(/\s+/)[0] ?? "";
  const initial = firstName.charAt(0).toUpperCase() || "?";

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={t("nav.account")}
        className={cn(
          "inline-flex size-11 items-center justify-center rounded-full border border-plum/15 bg-blush font-bold text-plum outline-none transition-colors focus-visible:ring-4 focus-visible:ring-rose/40 data-[state=open]:bg-peach-soft md:w-auto md:max-w-48 md:gap-1.5 md:px-4 md:text-[0.9rem]",
          className,
        )}
      >
        <span className="md:hidden">{initial}</span>
        <span className="hidden truncate md:inline">{firstName}</span>
        <ChevronDown aria-hidden className="hidden size-4 shrink-0 md:block" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-52 rounded-2xl border border-plum/10 bg-white p-2 shadow-card outline-none"
        >
          <p className="truncate px-3 py-2 text-[0.85rem] text-ink-soft">{t("nav.greeting", { name: firstName })}</p>
          <DropdownMenu.Separator className="my-1 h-px bg-plum/10" />
          <DropdownMenu.Item
            disabled={logout.isPending}
            onSelect={() => logout.mutate(undefined, { onSettled: () => void navigate({ to: "/" }) })}
            className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl px-3 text-[0.95rem] font-bold text-ink outline-none data-[disabled]:opacity-50 data-[highlighted]:bg-blush data-[highlighted]:text-rose"
          >
            <LogOut aria-hidden className="size-4" />
            {t("nav.logout")}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export { AccountMenu };
