"use client";

import Image, { ImageProps } from "next/image";
import { useState, useEffect } from "react";

export function replaceLocalhostWithNgrok(url: string) {
  return url.replace("http://localhost", "https://d964-116-96-44-25.ngrok-free.app/");
}

export default function ImageFallback(props: ImageProps) {
  const { src, alt, ...rest } = props;
  const [imgSrc, setImgSrc] = useState(src || "/placeholder.svg");

  // Update imgSrc when src prop changes
  useEffect(() => {
    // setImgSrc(src || "/placeholder.svg");
    setImgSrc(src || "/placeholder.svg");
  }, [src]);

  return (
    <Image
      {...rest}
      src={imgSrc}
      // src={replaceLocalhostWithNgrok(imgSrc.toString())}
      alt={alt}
      onError={() => setImgSrc("/placeholder.svg")}
      unoptimized
    />
  );
}
