"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { SmoothScroll } from "./SmoothScroll";
import { ProductDialogProvider } from "@/components/ui/ProductDialog";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ ease: [0.22, 1, 0.36, 1] }}>
      <SmoothScroll>
        <ProductDialogProvider>{children}</ProductDialogProvider>
      </SmoothScroll>
    </MotionConfig>
  );
}
