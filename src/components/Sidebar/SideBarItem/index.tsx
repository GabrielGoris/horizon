import { NavLink } from "react-router-dom";
import { CountBadge } from "../../CountBadge";
import type { SidebarItemProps } from "../types";

export function SidebarItem({
  label,
  icon,
  to,
  end,
  activeVariant = 'secondary',
  badge = 0,
  collapsed = false,
  onClick,
}: SidebarItemProps) {
  const baseClass = `relative flex h-[44px] shrink-0 items-center rounded-lg text-[12px] font-semibold uppercase tracking-[0.07em] transition-colors duration-150 ${collapsed ? "mx-auto w-[44px] justify-center" : "w-full gap-3 px-[18px]"}`;

  const activeClass = activeVariant === 'primary' ? "bg-noir-gold text-black font-bold shadow-md shadow-noir-gold/10" : "bg-[linear-gradient(90deg,rgba(212,175,55,0.12)_0%,rgba(255,255,255,0.045)_44%,rgba(255,255,255,0.02)_100%)] text-white font-bold shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]";
  const inactiveClass = "text-neutral-500 hover:bg-white/[0.035] hover:text-noir-champagne";

  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      title={collapsed ? label : undefined}
      aria-label={collapsed ? label : undefined}
      className={({ isActive }) => {
        return `${baseClass} ${isActive ? activeClass : inactiveClass}`;
      }}
    >
      {({ isActive }) => {
        return (
          <>
            <span className={`flex h-[15px] w-[15px] shrink-0 items-center justify-center ${isActive ? 'opacity-95' : 'opacity-70'}`}>
              {icon}
            </span>
            {collapsed ? (
              badge > 0 && <span aria-hidden className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-noir-gold" />
            ) : (
              <>
                <span className="truncate">{label}</span>
                <CountBadge count={badge} className="ml-auto" />
              </>
            )}
          </>
        );
      }}
    </NavLink>
  );
}
