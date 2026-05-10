import { useEffect, useRef, useState } from "react"

const useVideoObserver = () => {

  const videoRef = useRef(null)

  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {

    const currentVideo = videoRef.current

    if (!currentVideo) return

    const observer = new IntersectionObserver(

      ([entry]) => {

        const visible = entry.isIntersecting

        setIsVisible(visible)

        // PLAY ONLY WHEN VISIBLE
        if (visible) {

          currentVideo.play().catch(() => {})

        } else {

          currentVideo.pause()

          // OPTIONAL:
          currentVideo.currentTime =
            currentVideo.currentTime
        }
      },

      {
        threshold: 0.7
      }
    )

    observer.observe(currentVideo)

    return () => {

      if (currentVideo) {
        observer.unobserve(currentVideo)
      }

      observer.disconnect()
    }

  }, [])

  return {
    videoRef,
    isVisible
  }
}

export default useVideoObserver