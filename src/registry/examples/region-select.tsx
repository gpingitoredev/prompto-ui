import { useState } from "react"
import { RegionSelect, findRegion, type RegionSelectValue } from "@/components/ui/region-select"

export default function RegionSelectDemo() {
  const [value, setValue] = useState<RegionSelectValue>({ region: "08", province: "BO" })
  const region = value.region ? findRegion(value.region) : undefined

  return (
    <div className="grid w-full max-w-xl gap-4">
      <div className="grid gap-1">
        <p className="font-display text-[17px] font-semibold tracking-[-0.02em]">Sede operativa</p>
        <p className="text-sm text-muted-foreground">Cerca per nome o sigla: scrivi “FC” o “forli”. Puoi anche partire dalla provincia.</p>
      </div>

      <RegionSelect value={value} onValueChange={setValue} regionName="regione" provinceName="provincia" required />

      <div className="flex flex-wrap items-center gap-2 rounded-xl bg-muted/45 px-3.5 py-2.5 font-mono text-xs text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] dark:bg-input/20">
        <span className="text-foreground/70">valore</span>
        <span>
          {"{ "}region: <span className="text-brand">{value.region ? `"${value.region}"` : "null"}</span>, province:{" "}
          <span className="text-brand">{value.province ? `"${value.province}"` : "null"}</span>
          {" }"}
        </span>
        {region && <span className="ml-auto font-sans">{region.provinces.length} province in {region.name}</span>}
      </div>
    </div>
  )
}
