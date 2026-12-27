"use client";

import { useEffect, useRef, useState } from "react";
import { isCalm } from "@/lib/motion";

/** A short video on top of its picture. It plays without sound while it is on the screen, and is not fetched before that. */
export function MovingPicture({ src }: { src: string }) {
  const film = useRef<HTMLVideoElement>(null);
  const [isMoving, setIsMoving] = useState(false);

  useEffect(() => {
    const video = film.current;
    if (!video || isCalm()) return;
    const observer = new IntersectionObserver((entries) => {
      // A phone that saves power can refuse to start a video. Then the picture stays.
      if (entries.at(-1)?.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, []);

  return (
    <video
      ref={film}
      className={isMoving ? "is-moving" : undefined}
      src={src}
      preload="none"
      loop
      muted
      playsInline
      aria-hidden="true"
      onTimeUpdate={({ currentTarget }) => {
        if (currentTarget.currentTime > 0) setIsMoving(true);
      }}
    />
  );
}
