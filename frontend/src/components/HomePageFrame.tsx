import React from "react";

type HomePageFrameProps = {
  children?: React.ReactNode;
  background?: string; // allow override
};

export default function HomePageFrame({ children }: HomePageFrameProps) {
  return (
    <section
      className="font-chelsea relative mx-auto rounded-[32px] w-[1200px] h-[800px] overflow-hidden bg-[url('/home-bg.png')] bg-cover bg-center bg-no-repeat"
    >
      <div className="absolute inset-0 md:p-6">
        {children}
      </div>
    </section>
  );
}
