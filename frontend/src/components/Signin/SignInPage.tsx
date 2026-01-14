import React from "react";
import SignInCard from "./SignInCard";

const SignInPage: React.FC = () => {
  return (
    <div className="min-h-screen w-full bg-[#6C9747] text-white font-chelsea">
      {/* Wider container */}
      <div className="relative max-w-[1600px] 2xl:max-w-[1800px] mx-auto px-6 sm:px-8 pt-24 pb-20">
        {/* Title */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl text-center drop-shadow-sm mb-10">
          School Login
        </h1>

        {/* Three-column stage: left | card | right */}
        <div className="grid grid-cols-12 items-end gap-4 md:gap-6 overflow-visible ">

          {/* Left character */}
          <div
            className="
              col-span-12
              md:col-span-4
              lg:col-span-3
              xl:col-span-4
              hidden md:flex justify-center
            "
          >
            <img
              src="/signin_left.png"
              alt="Happy student on the left"
              className="
                max-w-none shrink-0 h-auto
                w-64 sm:w-72 md:w-80 lg:w-96 xl:w-[22rem]
                select-none pointer-events-none translate-y-6
              "
              draggable={false}
            />
          </div>

          {/* Center Card */}
          <div
            className="
              col-span-12
              md:col-span-4
              lg:col-span-6
              xl:col-span-4
              flex justify-center
            "
          >
            <div className="w-[360px] sm:w-[420px] md:w-[520px] lg:w-[560px] xl:w-[600px]">
              <SignInCard />
            </div>
          </div>

          {/* Right character */}
          <div
            className="
              col-span-12
              md:col-span-4
              lg:col-span-3
              xl:col-span-4
              hidden md:flex justify-center
            "
          >
            <img
              src="/signin_right.png"
              alt="Happy student on the right"
              className="
                max-w-none shrink-0 h-auto
                w-64 sm:w-72 md:w-80 lg:w-96 xl:w-[22rem]
                select-none pointer-events-none translate-y-6
              "
              draggable={false}
            />
          </div>

        </div>


      </div>
    </div>
  );
};

export default SignInPage;