import { useEffect, useState } from "react"

export function useRoute() {
  const get = () => location.hash.replace(/^#\/?/, "").split("/").filter(Boolean)
  const [route, setRoute] = useState(get)
  useEffect(() => {
    const on = () => {
      setRoute(get())
      window.scrollTo({ top: 0 })
    }
    addEventListener("hashchange", on)
    return () => removeEventListener("hashchange", on)
  }, [])
  return route
}

export const href = (...parts: string[]) => `#/${parts.join("/")}`
