import React from "react";

type PopupFrameProps = {
  children?: React.ReactNode;
  background?: string; // allow override
};

export default function PopupFrame({ children, background = "white" }: PopupFrameProps) {
  return (
    <section
      className={"font-chelsea relative mx-auto rounded-[32px] w-[1100px] h-[700px]"}
      style={{ background }}
    >
      <div className="absolute inset-0 md:p-4 overflow-hidden">
        {children}
      </div>
    </section>
  );
}
