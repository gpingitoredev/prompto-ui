import { Avatar, AvatarGroup } from "@/components/ui/avatar"

export default function AvatarDemo() {
  return (
    <div className="flex flex-wrap items-center gap-8">
      <Avatar src="https://i.pravatar.cc/96?img=12" alt="Marco" fallback="MR" />
      <Avatar src="https://i.pravatar.cc/96?img=47" alt="Giulia" fallback="GB" className="rounded-lg" />
      <Avatar fallback="KU" className="size-10" />
      <AvatarGroup>
        <Avatar src="https://i.pravatar.cc/96?img=5" alt="" fallback="AL" />
        <Avatar src="https://i.pravatar.cc/96?img=8" alt="" fallback="LB" />
        <Avatar src="https://i.pravatar.cc/96?img=32" alt="" fallback="SC" />
        <Avatar fallback="+3" />
      </AvatarGroup>
    </div>
  )
}
