import { useState, useEffect, useCallback } from "react";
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

const ROTATIONS = [-4, 2, 5];
const OFFSETS = [
  { x: 0, y: 0 },
  { x: 8, y: 6 },
  { x: -6, y: 10 },
];

export default function HeroCardDeck() {
  const [order, setOrder] = useState([0, 1, 2]);
  const [isShuffling, setIsShuffling] = useState(false);

  const shuffle = useCallback(() => {
    if (isShuffling) return;
    setIsShuffling(true);
    setOrder(prev => {
      const next = [...prev];
      const first = next.shift()!;
      next.push(first);
      return next;
    });
    setTimeout(() => setIsShuffling(false), 700);
  }, [isShuffling]);

  useEffect(() => {
    const timer = setInterval(shuffle, 4000);
    return () => clearInterval(timer);
  }, [shuffle]);

  return (
    <div className="relative w-full max-w-lg mx-auto" style={{ aspectRatio: "1/1" }}>
      <div className="relative w-full h-full">
        {order.map((photoIdx, stackIdx) => {
          const isTop = stackIdx === 0;
          const photo = PHOTOS[photoIdx];
          const rotation = ROTATIONS[photoIdx];
          const offset = OFFSETS[photoIdx];

          return (
            <motion.div
              key={photoIdx}
              className="absolute inset-0 rounded-2xl overflow-hidden shadow-2xl border-4 border-white"
              initial={false}
              animate={{
                rotate: rotation,
                x: offset.x,
                y: offset.y,
                scale: isTop ? 1 : 0.95 - stackIdx * 0.03,
                zIndex: 10 - stackIdx,
                opacity: 1 - stackIdx * 0.15,
              }}
              transition={{
                type: "spring",
                stiffness: 200,
                damping: 22,
                mass: 1,
              }}
              style={{ transformOrigin: "center center" }}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                className="w-full h-full object-cover"
                loading={isTop ? "eager" : "lazy"}
                width={600}
                height={600}
              />
              {/* Subtle gradient overlay on back cards for depth */}
              {stackIdx > 0 && (
                <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
