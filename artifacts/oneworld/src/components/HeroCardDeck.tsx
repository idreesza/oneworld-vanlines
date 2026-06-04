import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const PHOTOS = [
  {
    src: "/gallery-custom/image_1780606275024.png",
    alt: "One World Van Lines — Long Distance Professional Movers",
  },
  {
    src: "/gallery-custom/image_1780606293214.png",
    alt: "Inside a fully packed One World Van Lines moving truck",
  },
  {
    src: "/gallery-custom/image_1780606312640.png",
    alt: "Professional floor and stair protection during a move",
  },
];

export default function HeroCardDeck() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex(i => (i + 1) % PHOTOS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full max-w-lg mx-auto" style={{ aspectRatio: "1/1" }}>
      <div className="relative w-full h-full rounded-2xl overflow-hidden shadow-2xl border-4 border-white">
        <AnimatePresence mode="sync">
          <motion.img
            key={index}
            src={PHOTOS[index].src}
            alt={PHOTOS[index].alt}
            className="absolute inset-0 w-full h-full object-cover"
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 1.8, ease: "easeInOut" }}
            width={600}
            height={600}
          />
        </AnimatePresence>
      </div>
    </div>
  );
}
