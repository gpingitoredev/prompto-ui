import { useEffect, useRef, useState } from "react"
import { FileDropzone, FileItem, FileList } from "@/components/ui/file-dropzone"
import type { FileItemStatus } from "@/components/ui/file-dropzone"

type Upload = { id: string; file: File; progress: number; status: FileItemStatus; error?: string }

function fakeFile(name: string, sizeKb: number, type: string) {
  return new File([new Uint8Array(sizeKb * 1024)], name, { type })
}

const initial: Upload[] = [
  { id: "a", file: fakeFile("presentazione-q3.pdf", 2480, "application/pdf"), progress: 100, status: "done" },
  { id: "b", file: fakeFile("brand-kit-2026.zip", 7340, "application/zip"), progress: 42, status: "uploading" },
  { id: "c", file: fakeFile("video-onboarding.mp4", 9200, "video/mp4"), progress: 0, status: "error", error: "Connessione interrotta. Riprova." },
]

export default function FileDropzoneDemo() {
  const [uploads, setUploads] = useState<Upload[]>(initial)
  const timers = useRef(new Map<string, number>())

  const start = (id: string) => {
    window.clearInterval(timers.current.get(id))
    const willFail = Math.random() < 0.2
    const t = window.setInterval(() => {
      setUploads((list) =>
        list.map((u) => {
          if (u.id !== id) return u
          const next = Math.min(u.progress + 6 + Math.random() * 14, 100)
          if (willFail && next > 60) {
            window.clearInterval(t)
            return { ...u, status: "error", error: "Caricamento non riuscito. Riprova." }
          }
          if (next >= 100) {
            window.clearInterval(t)
            return { ...u, progress: 100, status: "done" }
          }
          return { ...u, progress: next }
        })
      )
    }, 220)
    timers.current.set(id, t)
  }

  useEffect(() => {
    const map = timers.current
    start("b")
    return () => map.forEach((t) => window.clearInterval(t))
  }, [])

  const add = (files: File[]) => {
    const items = files.map((file) => ({ id: crypto.randomUUID(), file, progress: 0, status: "uploading" as const }))
    setUploads((list) => [...list, ...items])
    items.forEach((i) => start(i.id))
  }

  const remove = (id: string) => {
    window.clearInterval(timers.current.get(id))
    setUploads((list) => list.filter((u) => u.id !== id))
  }

  const retry = (id: string) => {
    setUploads((list) => list.map((u) => (u.id === id ? { ...u, progress: 0, status: "uploading", error: undefined } : u)))
    start(id)
  }

  const caricati = uploads.filter((u) => u.status === "done").length
  const inCorso = uploads.filter((u) => u.status === "uploading").length

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex items-end justify-between gap-3">
        <div className="grid gap-1">
          <p className="font-display text-[17px] font-semibold tracking-[-0.02em]">Allegati del progetto</p>
          <p className="text-[13px] text-muted-foreground">Condivisi con tutto il team di Studio Bianchi.</p>
        </div>
        <span
          aria-live="polite"
          className="shrink-0 rounded-full bg-brand/10 px-2.5 py-1 text-xs font-semibold tabular-nums text-brand ring-1 ring-inset ring-brand/20"
        >
          {inCorso > 0 ? `${inCorso} in caricamento` : `${caricati} di ${uploads.length} caricati`}
        </span>
      </div>
      <FileDropzone
        accept="image/*,.pdf,.zip,video/*"
        maxSize={10 * 1024 * 1024}
        maxFiles={6}
        currentCount={uploads.length}
        onFilesAccepted={add}
      />
      {uploads.length > 0 && (
        <FileList>
          {uploads.map((u) => (
            <FileItem
              key={u.id}
              file={u.file}
              progress={u.progress}
              status={u.status}
              error={u.error}
              onRemove={() => remove(u.id)}
              onRetry={() => retry(u.id)}
            />
          ))}
        </FileList>
      )}
    </div>
  )
}
