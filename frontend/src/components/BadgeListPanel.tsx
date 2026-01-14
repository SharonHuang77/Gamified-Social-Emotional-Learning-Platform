import React from "react";

type BadgeItem = {
  icon: string;
  text: string;
};

type BadgeListPanelProps = {
  title: string;
  items: BadgeItem[];
  className?: string;
  style?: React.CSSProperties;
  fixedSize?: boolean;
  /** size of the left icon for each item (px) */
  iconSize?: number;
  /** title font size (px) */
  titleFontSize?: number;
  /** item text font size (px) */
  itemFontSize?: number;
};

export default function BadgeListPanel({
  title,
  items,
  className = "",
  style,
  fixedSize = false,
  iconSize = 40,
  titleFontSize = 48,
  itemFontSize = 24,
}: BadgeListPanelProps) {
  return (
    <section
      className={`font-chelsea rounded-[40px] bg-[#FFF8E7] ${className}`}
      style={{
        ...(fixedSize ? { width: 520, height: 580 } : {}),
        boxSizing: "border-box",
        padding: "40px 40px 32px",
        ...style,
      }}
    >
      {/* Title */}
      <div className="pb-6">
        <h2
          className="tracking-tight"
          style={{
            color: "#93B0AD",
            fontSize: titleFontSize,
            lineHeight: "1.1",
            margin: 0,
          }}
        >
          {title}
        </h2>
      </div>

      {/* List */}
      <ul className="space-y-5">
        {items.map((it, idx) => (
          <li key={idx} className="flex items-center gap-4">
            <img
              src={it.icon}
              alt=""
              width={iconSize}
              height={iconSize}
              className="shrink-0"
            />
            <span
              style={{
                color: "#754024",
                fontSize: itemFontSize,
                lineHeight: "1.4",
              }}
            >
              {it.text}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
