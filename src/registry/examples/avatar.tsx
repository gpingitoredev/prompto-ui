import { Avatar, AvatarGroup } from "@/components/ui/avatar"

const team = [
  { img: 5, name: "Alessia Leone", i: "AL" },
  { img: 8, name: "Luca Bruno", i: "LB" },
  { img: 32, name: "Sara Conti", i: "SC" },
  { img: 14, name: "Davide Galli", i: "DG" },
]

export default function AvatarDemo() {
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-8">
      <div className="flex flex-wrap items-end justify-center gap-5">
        <Avatar src="https://i.pravatar.cc/96?img=12" alt="Marco Rinaldi" fallback="MR" className="size-12" status="online" />
        <Avatar src="https://i.pravatar.cc/96?img=47" alt="Giulia Bassi" fallback="GB" className="size-10" status="away" />
        <Avatar alt="Chiara Ugolini" fallback="CU" className="size-10" status="busy" />
        <Avatar src="https://i.pravatar.cc/96?img=59" alt="Paolo Ferri" fallback="PF" className="size-8 rounded-[10px]" />
        <Avatar alt="Elena Moretti" fallback="EM" className="size-8" status="offline" />
      </div>

      <div className="flex w-full items-center gap-3 rounded-2xl bg-card p-3 pr-4 shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-16px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--border),inset_0_1px_0_rgb(255_255_255/0.05)]">
        <Avatar src="https://i.pravatar.cc/96?img=45" alt="Laura Colombo" fallback="LC" className="size-10" status="online" />
        <div className="grid min-w-0 flex-1 gap-0.5">
          <span className="truncate text-sm font-semibold">Laura Colombo</span>
          <span className="truncate text-xs text-muted-foreground">Product designer · Milano</span>
        </div>
        <AvatarGroup>
          {team.map((p) => (
            <Avatar key={p.i} src={`https://i.pravatar.cc/96?img=${p.img}`} alt={p.name} title={p.name} fallback={p.i} className="size-7" />
          ))}
          <Avatar fallback="+3" className="size-7 [&>span]:text-[10px]" />
        </AvatarGroup>
      </div>
    </div>
  )
}
