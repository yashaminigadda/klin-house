"use client";

import React from "react";

interface StageProps {
  id: string;
  heightVh: number;
  back?: React.ReactNode;
  front?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export function Stage({ id, heightVh, back, front, className = "", style }: StageProps) {
  return (
    <section
      id={id}
      data-stage={id}
      className={`stage-section ${className}`}
      style={{ height: `${heightVh}vh`, ...style }}
    >
      <div className="stage-sticky-wrap">
        {back ? <div className="stage-back">{back}</div> : null}
        {front ? <div className="stage-front">{front}</div> : null}
      </div>
    </section>
  );
}
