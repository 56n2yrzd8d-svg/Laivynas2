"use client";

import { useRouter } from "next/navigation";
import { LiquidButton } from "@/components/ui/liquid-glass-button";

type Props = React.ComponentProps<typeof LiquidButton> & { href: string };

/** Liquid glass mygtukas, veikiantis kaip nuoroda (navigacija paspaudus). */
export function LiquidLinkButton({ href, children, ...props }: Props) {
  const router = useRouter();
  const external = /^https?:\/\//.test(href);
  return (
    <LiquidButton
      onClick={() =>
        external ? window.open(href, "_blank", "noopener") : router.push(href)
      }
      {...props}
    >
      {children}
    </LiquidButton>
  );
}
