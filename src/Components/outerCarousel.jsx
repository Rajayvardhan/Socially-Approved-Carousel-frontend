import useEmblaCarousel from "embla-carousel-react"


import VideoCard from "./videoCard"

const OuterCarousel = ({  videos,
  onVideoClick }) => {

  const [emblaRef] = useEmblaCarousel({
    dragFree: true,
    align: "start"
  })

  return (
    <div
      ref={emblaRef}
      className="overflow-hidden"
    >

      <div className="flex gap-6">

        {videos.map((video) => (

          <div
            key={video.id}
            className="flex-[0_0_280px]"
          >

            <VideoCard
              video={video}
              onClick={onVideoClick}
            />

          </div>

        ))}

      </div>

    </div>
  )
}

export default OuterCarousel