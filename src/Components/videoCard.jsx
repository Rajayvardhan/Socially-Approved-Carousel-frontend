import { memo, useState } from "react"

import useVideoObserver from "../Hooks/useVideoObserver"

import Loader from "./loder"

const VideoCard = ({
  video,
  onClick
}) => {

  const [loading, setLoading] =
    useState(false)

  const [videoReady, setVideoReady] =
    useState(false)

  const {
    videoRef,
    isVisible
  } = useVideoObserver()

  return (

    <div
      onClick={() => onClick(video)}
      className="
        relative
        w-full
        h-[500px]
        rounded-[32px]
        overflow-hidden
        cursor-pointer
        group
        bg-black
      "
    >

      {/* LOADER */}
      {
        loading &&
        isVisible &&
        !videoReady &&
        (
          <Loader />
        )
      }

      <video
        ref={videoRef}

        // LOAD ONLY WHEN VISIBLE
        src={
          isVisible
            ? video.videoUrl
            : ""
        }

        poster={video.thumbnail}

        preload="metadata"

        muted

        autoPlay={isVisible}

        loop

        playsInline

        // START LOADING
        onLoadStart={() => {

          if (!videoReady) {

            setLoading(true)
          }
        }}

        // VIDEO READY
        onLoadedData={() => {

          setLoading(false)

          setVideoReady(true)
        }}

        // BUFFERING
        onWaiting={() => {

          if (!videoReady) {

            setLoading(true)
          }
        }}

        // ERROR
        onError={() => {

          setLoading(false)
        }}

        className="
          w-full
          h-full
          object-cover
          transition-all
          duration-500
          group-hover:scale-105
        "
      />

      {/* OVERLAY */}
      <div className="
        absolute
        inset-0
        bg-black/10
      " />

    </div>
  )
}

export default memo(VideoCard)