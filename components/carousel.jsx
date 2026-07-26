import React, { useRef } from 'react';

const Carousel = ({data }) => {
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -150 : 150,
        behavior: 'smooth',
      });
    }
  };

const formatTime = (unixTimestamp) => {
  if (!unixTimestamp) return "";
  return new Date(unixTimestamp * 1000)
    .toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
    .toUpperCase(); // Capitalize AM/PM
};


  return (
    <div className="bg-[#0b0f2f] text-white p-4 sm:p-6 lg:p-8 rounded-md w-full max-w-screen-xl mx-auto min-h-[240px]">
      <div className="flex justify-between items-center mb-4 min-h-12 w-full">
        <button
          onClick={() => scroll('left')}
          className="btn btn-sm btn-circle bg-[#1a1d3a] text-white border-none hover:bg-[#2a2d4a]"
        >
          ❮
        </button>
        <button
          onClick={() => scroll('right')}
          className="btn btn-sm btn-circle bg-[#1a1d3a] text-white border-none hover:bg-[#2a2d4a] mr-0 sm:mr-3 "
        >
          ❯
        </button>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto scroll-smooth no-scrollbar min-h-[180px] items-center "
      >
        
        {data?.list?.length > 0 && data.list.map((item, index) => {
  const iconUrl = item.weather?.[0]?.icon 
    ? `https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png` 
    : null;

  return (
    <div
      key={index}
      className="flex flex-col items-center justify-center w-28 h-40 bg-[#1a1d3a] rounded-lg shadow-md p-2 shrink-0"
    >
      <span className="text-sm mb-2">{formatTime(item.dt)}</span>
      <span className="text-xs sm:text-sm md:text-base lg:text-base xl:text-lg font-semibold text-center mb-1 w-full break-words">
        {item.weather[0].main}
      </span>
 
      <span className="text-3xl mb-2">
        {iconUrl ? <img src={iconUrl} alt="icon" className="w-16 h-16" /> : <span className="text-4xl">⛅</span>}
      </span>
      <span className="text-sm">{Math.round(item.main?.temp ?? 0)}°C</span>
    </div>
  );
})}

      </div>
    </div>
  );
};

export default Carousel;
