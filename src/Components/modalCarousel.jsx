import { useEffect, useRef, useState } from "react"

import useEmblaCarousel from "embla-carousel-react"

import API from "../api/VideoApi"

import {
  X,
  Heart,
  Share2,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause
} from "lucide-react"

const ModalCarousel = ({
  videos,
  selectedVideo,
  setSelectedVideo
}) => {

  const startIndex =
    videos.findIndex(
      (v) => v.id === selectedVideo?.id
    )

  const [activeIndex, setActiveIndex] =
    useState(startIndex)

  const [likedVideos, setLikedVideos] =
    useState({})

  const [videoLikes, setVideoLikes] =
    useState({})

  const [muted, setMuted] =
    useState(true)

  const [playing, setPlaying] =
    useState(true)

  const [progress, setProgress] =
    useState(0)

  const videoRefs = useRef([])

  const [emblaRef, emblaApi] =
    useEmblaCarousel({
      loop: false,
      align: "center",
      startIndex,
      containScroll: "trimSnaps"
    })

  // =========================
  // INITIALIZE LIKES
  // =========================
  useEffect(() => {

    const likesMap = {}

    videos.forEach((video) => {

      likesMap[video.id] =
        video.likes

    })

    setVideoLikes(likesMap)

  }, [videos])

  // =========================
  // BODY SCROLL LOCK
  // =========================
  useEffect(() => {

    document.body.style.overflow =
      "hidden"

    return () => {

      document.body.style.overflow =
        "auto"
    }

  }, [])

  // =========================
  // EMBLA SELECT
  // =========================
  useEffect(() => {

    if (!emblaApi) return

    const onSelect = () => {

      const index =
        emblaApi.selectedScrollSnap()

      setActiveIndex(index)

      setProgress(0)
    }

    emblaApi.on("select", onSelect)

    onSelect()

    return () => {

      emblaApi.off(
        "select",
        onSelect
      )
    }

  }, [emblaApi])

  // =========================
  // PLAY ONLY ACTIVE VIDEO
  // =========================
  useEffect(() => {

    videoRefs.current.forEach(
      (video, index) => {

        if (!video) return

        if (index === activeIndex) {

          video.play().catch(() => {})

        } else {

          video.pause()
        }
      }
    )

  }, [activeIndex])

  // =========================
  // VIDEO PROGRESS
  // =========================
  useEffect(() => {

    const video =
      videoRefs.current[activeIndex]

    if (!video) return

    const updateProgress = () => {

      const currentProgress =
        (
          video.currentTime /
          video.duration
        ) * 100

      setProgress(
        currentProgress || 0
      )
    }

    video.addEventListener(
      "timeupdate",
      updateProgress
    )

    return () => {

      video.removeEventListener(
        "timeupdate",
        updateProgress
      )
    }

  }, [activeIndex])

  // =========================
  // KEYBOARD SUPPORT
  // =========================
  useEffect(() => {

    const handleKeyDown = (e) => {

      if (e.key === "Escape") {

        setSelectedVideo(null)
      }

      if (e.key === "ArrowRight") {

        emblaApi?.scrollNext()
      }

      if (e.key === "ArrowLeft") {

        emblaApi?.scrollPrev()
      }

      if (e.code === "Space") {

        e.preventDefault()

        togglePlay()
      }
    }

    window.addEventListener(
      "keydown",
      handleKeyDown
    )

    return () => {

      window.removeEventListener(
        "keydown",
        handleKeyDown
      )
    }

  }, [emblaApi, playing])

  // =========================
  // TOGGLE PLAY
  // =========================
  const togglePlay = () => {

    const video =
      videoRefs.current[activeIndex]

    if (!video) return

    if (playing) {

      video.pause()

    } else {

      video.play()
    }

    setPlaying(!playing)
  }

  // =========================
  // TOGGLE MUTE
  // =========================
  const toggleMute = () => {

    const video =
      videoRefs.current[activeIndex]

    if (!video) return

    video.muted = !muted

    setMuted(!muted)
  }

  // =========================
  // LIKE VIDEO
  // =========================
  const handleLike = async (
    videoId
  ) => {

    // PREVENT MULTIPLE LIKES
    if (likedVideos[videoId]) return

    // OPTIMISTIC UI
    setLikedVideos((prev) => ({
      ...prev,
      [videoId]: true
    }))

    setVideoLikes((prev) => ({
      ...prev,
      [videoId]:
        prev[videoId] + 1
    }))

    try {

      await API.post("/like", {
        videoId
      })

    } catch (error) {

      console.log(error)

      // ROLLBACK
      setLikedVideos((prev) => ({
        ...prev,
        [videoId]: false
      }))

      setVideoLikes((prev) => ({
        ...prev,
        [videoId]:
          prev[videoId] - 1
      }))
    }
  }

  // =========================
  // SHARE VIDEO
  // =========================
  const handleShare =
    async (video) => {

      try {

        const shareUrl =
          `${window.location.origin}?video=${video.id}`

        // NATIVE SHARE
        if (navigator.share) {

          await navigator.share({
            title: video.title,
            text:
              "Check out this video",
            url: shareUrl
          })

        } else {

          // FALLBACK COPY LINK
          await navigator.clipboard.writeText(
            shareUrl
          )

          alert("Link copied!")
        }

        // TRACK SHARE
        await API.post("/share", {
          videoId: video.id,
          platform: "copy_link"
        })

      } catch (error) {

        console.log(error)
      }
    }

  // =========================
  // EMBLA CONTROLS
  // =========================
  const scrollPrev = () => {

    emblaApi?.scrollPrev()
  }

  const scrollNext = () => {

    emblaApi?.scrollNext()
  }

  return (

    <div className="
      fixed
      inset-0
      z-50
      bg-black/90
      flex
      items-center
      justify-center
    ">

      {/* CLOSE */}
      <button
        onClick={() =>
          setSelectedVideo(null)
        }
        className="
          absolute
          top-5
          right-5
          text-white
          z-50
        "
      >
        <X size={40} />
      </button>

      {/* LEFT */}
      <button
        onClick={scrollPrev}
        className="
          absolute
          left-10
          top-1/2
          -translate-y-1/2
          text-white
          z-50
        "
      >
        <ChevronLeft size={40} />
      </button>

      {/* RIGHT */}
      <button
        onClick={scrollNext}
        className="
          absolute
          right-10
          top-1/2
          -translate-y-1/2
          text-white
          z-50
        "
      >
        <ChevronRight size={40} />
      </button>

      {/* EMBLA */}
      <div
        ref={emblaRef}
        className="
          overflow-hidden
          w-full
          max-w-[1200px]
        "
      >

        <div className="flex">

          {
            videos.map(
              (video, index) => {

                const isActive =
                  index === activeIndex

                return (

                  <div
                    key={video.id}
                    className="
                      flex-[0_0_100%]
                      flex
                      justify-center
                    "
                  >

                    <div
                      className={`
                        relative
                        rounded-3xl
                        overflow-hidden
                        bg-black
                        shadow-2xl
                        transition-all
                        duration-500

                        ${
                          isActive
                            ? "w-[380px] h-[700px]"
                            : "w-[280px] h-[540px] opacity-40 scale-90"
                        }
                      `}
                    >

                      {/* VIDEO */}
                      <video
                        ref={(el) =>
                          videoRefs.current[index] =
                            el
                        }

                        src={video.videoUrl}

                        poster={
                          video.thumbnail
                        }

                        preload="none"

                        muted={muted}

                        loop

                        playsInline

                        className="
                          w-full
                          h-full
                          object-cover
                        "
                      />

                      {/* PROGRESS */}
                      {
                        isActive && (

                          <div className="
                            absolute
                            top-3
                            left-3
                            right-3
                            h-1
                            bg-white/30
                          ">

                            <div
                              className="
                                h-full
                                bg-white
                              "
                              style={{
                                width:
                                  `${progress}%`
                              }}
                            />

                          </div>
                        )
                      }

                      {/* CONTROLS */}
                      {
                        isActive && (

                          <div className="
                            absolute
                            right-4
                            bottom-36
                            text-white
                            flex
                            flex-col
                            gap-5
                          ">

                            {/* LIKE */}
                            <button
                              onClick={() =>
                                handleLike(
                                  video.id
                                )
                              }
                              className="
                                flex
                                flex-col
                                items-center
                                gap-1
                              "
                            >

                              <Heart
                                fill={
                                  likedVideos[
                                    video.id
                                  ]
                                    ? "red"
                                    : "transparent"
                                }

                                color={
                                  likedVideos[
                                    video.id
                                  ]
                                    ? "red"
                                    : "white"
                                }
                              />

                              <span className="text-sm">

                                {
                                  videoLikes[
                                    video.id
                                  ] || 0
                                }

                              </span>

                            </button>

                            {/* SHARE */}
                            <button
                              onClick={() =>
                                handleShare(
                                  video
                                )
                              }
                            >
                              <Share2 />
                            </button>

                            {/* MUTE */}
                            <button
                              onClick={
                                toggleMute
                              }
                            >

                              {
                                muted
                                  ? (
                                    <VolumeX />
                                  )
                                  : (
                                    <Volume2 />
                                  )
                              }

                            </button>

                            {/* PLAY */}
                            <button
                              onClick={
                                togglePlay
                              }
                            >

                              {
                                playing
                                  ? (
                                    <Pause />
                                  )
                                  : (
                                    <Play />
                                  )
                              }

                            </button>

                          </div>
                        )
                      }

                    </div>

                  </div>
                )
              }
            )
          }

        </div>

      </div>

    </div>
  )
}

export default ModalCarousel