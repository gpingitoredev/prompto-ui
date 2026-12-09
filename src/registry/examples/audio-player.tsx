import { useEffect, useState } from "react"
import { AudioLines } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { AudioPlayer } from "@/components/ui/audio-player"
import { renderSyntheticTrack } from "@/components/ui/waveform"

const tracks: { title: string; artist: string; bpm: number }[] = [
  { title: "Aurora sul Lago", artist: "Prompto Synth", bpm: 96 },
  { title: "Notturno a impulsi", artist: "Prompto Synth", bpm: 122 },
  { title: "Campane di vetro", artist: "Prompto Synth", bpm: 108 },
]

export default function AudioPlayerDemo() {
  const [buffers, setBuffers] = useState<(AudioBuffer | null)[]>([null, null, null])
  const [i, setI] = useState(0)
  const [started, setStarted] = useState(false)

  // Tracce generate al volo con Web Audio: nessun file e nessun URL esterno
  useEffect(() => {
    let alive = true
    tracks.forEach((t, k) =>
      renderSyntheticTrack({ bpm: t.bpm, duration: 28 }).then((b) => alive && setBuffers((bs) => bs.map((x, j) => (j === k ? b : x))))
    )
    return () => {
      alive = false
    }
  }, [])

  const go = (d: number) => {
    setStarted(true)
    setI((v) => (v + d + tracks.length) % tracks.length)
  }

  return (
    <Card className="w-full max-w-md">
      <CardContent>
        <AudioPlayer
          buffer={buffers[i]}
          title={tracks[i].title}
          artist={tracks[i].artist}
          autoPlay={started}
          cover={
            <span className="flex size-12 items-center justify-center rounded-xl bg-brand/10 text-brand ring-1 ring-inset ring-brand/20">
              <AudioLines aria-hidden="true" className="size-5" />
            </span>
          }
          onPrevious={() => go(-1)}
          onNext={() => go(1)}
          onPlayingChange={(p) => p && setStarted(true)}
        />
      </CardContent>
    </Card>
  )
}
