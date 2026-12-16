import { motion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";
import { ARCADE_EASE } from "@/constants/motion";

type ArcadeScreenProps = HTMLMotionProps<"div"> & {
  children: ReactNode;
};

export function ArcadeScreen({ children, className, ...rest }: ArcadeScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: ARCADE_EASE }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

type ArcadePopProps = HTMLMotionProps<"div"> & {
  children: ReactNode;
  delay?: number;
};

export function ArcadePop({ children, delay = 0, className, ...rest }: ArcadePopProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.26, delay, ease: ARCADE_EASE }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
