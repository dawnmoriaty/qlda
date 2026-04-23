"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ImageFallback from "@/components/ImageFallBack";

interface ProductImageGalleryProps {
  images: string[];
  productName: string;
}

const VISIBLE_COUNT = 5;

const ProductImageGallery: React.FC<ProductImageGalleryProps> = ({ images, productName }) => {
  const [selectedImage, setSelectedImage] = useState(0);
  const productImages = images.length > 0 ? images : ["/placeholder.svg"];

  const translateX = Math.max(0, selectedImage - Math.floor(VISIBLE_COUNT / 2)) * 88;

  return (
    <div className="lg:space-y-4 lg:col-span-6 w-full">
      {/* Main Image */}
      <div className="relative w-full max-w-2xl aspect-[4/3] bg-gray-100 rounded-lg overflow-hidden group mx-auto">
        <div className="absolute inset-0 flex items-center justify-between px-4 z-10">
          <button
            onClick={() =>
              setSelectedImage((prev) => (prev === 0 ? productImages.length - 1 : prev - 1))
            }
            className="p-2 rounded-full bg-white/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-md hover:bg-white"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <button
            onClick={() =>
              setSelectedImage((prev) => (prev === productImages.length - 1 ? 0 : prev + 1))
            }
            className="p-2 rounded-full bg-white/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-md hover:bg-white"
          >
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>
        <ImageFallback
          src={productImages[selectedImage] || "/placeholder.svg"}
          alt={productName}
          fill
          className="object-cover transition-transform duration-500"
          priority
          unoptimized
        />
      </div>

      {/* Slider-style Thumbnails (no scroll) */}
      <div className="relative mt-3 w-full overflow-hidden px-2">
        <div
          className="flex transition-transform duration-300 gap-2"
          style={{ transform: `translateX(-${translateX}px)` }}
        >
          {productImages.map((image, index) => (
            <button
              key={index}
              onClick={() => setSelectedImage(index)}
              className={`relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden p-0.5 transition
                ${
                  selectedImage === index
                    ? "outline outline-orange-500 outline-offset-2 bg-white"
                    : "hover:opacity-80 border border-gray-200"
                }`}
            >
              <div className="relative w-full h-full">
                <ImageFallback
                  src={image || "/placeholder.svg"}
                  alt={`Thumbnail ${index + 1}`}
                  fill
                  className="object-cover"
                  sizes="80px"
                  unoptimized
                />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProductImageGallery;
