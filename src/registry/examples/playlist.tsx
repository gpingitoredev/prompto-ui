import { useEffect, useState } from "react"
import { renderSyntheticTrack } from "@/components/ui/waveform"
import { PlaylistPlayer, type PlaylistTrack } from "@/components/ui/playlist"

const base: (Omit<PlaylistTrack, "buffer"> & { bpm: number; seconds: number })[] = [
  { id: "aurora", title: "Aurora sul Lago", artist: "Prompto Synth", bpm: 96, seconds: 30 },
  { id: "pulse", title: "Notturno a impulsi", artist: "Prompto Synth", bpm: 122, seconds: 24 },
  { id: "glass", title: "Campane di vetro", artist: "Prompto Synth", bpm: 108, seconds: 26 },
  { id: "aurora-2", title: "Alba lenta", artist: "Prompto Synth", bpm: 84, seconds: 20 },
]

export default function PlaylistDemo() {
  const [tracks, setTracks] = useState<PlaylistTrack[]>(base.map(({ bpm: _b, seconds, ...t }) => ({ ...t, duration: seconds })))

  // Audio sintetico generato nel browser con OfflineAudioContext
  useEffect(() => {
    let alive = true
    base.forEach((t) =>
      renderSyntheticTrack({ bpm: t.bpm, duration: t.seconds }).then((buffer) => alive && setTracks((ts) => ts.map((x) => (x.id === t.id ? { ...x, buffer } : x))))
    )
    return () => {
      alive = false
    }
  }, [])

  return <PlaylistPlayer tracks={tracks} title="Sintesi Prompto" className="max-w-3xl" />
}
