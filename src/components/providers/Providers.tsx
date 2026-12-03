"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { SmoothScroll } from "./SmoothScroll";
import { ProductDialogProvider } from "@/components/ui/ProductDialog";
import { TimeOfDayProvider } from "./TimeOfDay";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ ease: [0.22, 1, 0.36, 1] }}>
      <TimeOfDayProvider>
        <SmoothScroll>
          <ProductDialogProvider>{children}</ProductDialogProvider>
        </SmoothScroll>
      </TimeOfDayProvider>
    </MotionConfig>
  );
}
