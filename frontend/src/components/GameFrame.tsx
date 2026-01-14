import React from "react";

type GameFrameProps = {
  children?: React.ReactNode;
  background?: string; // allow override
};

export default function GameFrame({ children, background = "white" }: GameFrameProps) {
  return (
    <section
      className="font-chelsea relative mx-auto rounded-[32px]"
      style={{ 
        width: 1200, 
        height: 700, 
        padding: 40,
        background 
      }}
    >
      <div className="absolute inset-0 p-6 md:p-10 overflow-hidden">
        {children}
      </div>
    </section>
  );
}
