import { useEffect, useState } from "react"

import OuterCarousel from "../Components/outerCarousel"
import ModalCarousel from "../Components/modalCarousel"

import API from "../api/VideoApi"

const Home = () => {

  const [videos, setVideos] = useState([])

  const [loading, setLoading] = useState(true)

  const [selectedVideo, setSelectedVideo] =
    useState(null)

  // FETCH VIDEOS
  useEffect(() => {

    const fetchVideos = async () => {

      try {

        const response =
          await API.get("/videos")

        setVideos(response.data.videos)

      } catch (error) {

        console.log(error)

      } finally {

        setLoading(false)
      }
    }

    fetchVideos()

  }, [])

  if (loading) {

    return (
      <div className="
        min-h-screen
        flex
        items-center
        justify-center
        text-3xl
      ">
        Loading...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f5f5f5] overflow-hidden">

      {/* SECTION */}
      <div className="px-16 py-16">

        {/* HEADER */}
        <div className="mb-14 text-center">

          <h1 className="
            text-6xl
            font-bold
            tracking-tight
            text-zinc-800
          ">
            Our Bestsellers
          </h1>

          <p className="
            text-zinc-500
            text-xl
            mt-4
          ">
            Real people. Real products. Real results.
          </p>

        </div>

        {/* CAROUSEL */}
        <OuterCarousel
          videos={videos}
          onVideoClick={setSelectedVideo}
        />

      </div>

      {/* MODAL */}
      {
        selectedVideo && (
          <ModalCarousel
            videos={videos}
            selectedVideo={selectedVideo}
            setSelectedVideo={setSelectedVideo}
          />
        )
      }

    </div>
  )
}

export default Home