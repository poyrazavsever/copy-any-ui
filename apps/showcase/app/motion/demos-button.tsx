import { ArrowRight } from "lucide-react";
import { ArrowNudge } from "@/components/motion/arrow-nudge";
import { GlowBorder } from "@/components/motion/glow-border";
import { Magnetic } from "@/components/motion/magnetic";
import { Ripple } from "@/components/motion/ripple";
import { Shimmer } from "@/components/motion/shimmer";
import { Button } from "@/components/ui/button";
import type { Recipe } from "./demo";
import { LoadingSuccessDemo } from "./loading-success-demo";

export const buttonRecipes: Recipe[] = [
  {
    slug: "magnetic",
    title: "Magnetic",
    category: "button",
    prompt: "Make the main call-to-action pull toward the cursor",
    demo: (
      <div className="flex justify-center">
        <Magnetic>
          <Button size="lg">
            Get started <ArrowRight />
          </Button>
        </Magnetic>
      </div>
    ),
  },
  {
    slug: "shimmer",
    title: "Shimmer",
    category: "button",
    prompt: "Give the upgrade button a light sheen that sweeps across now and then",
    demo: (
      <div className="flex justify-center">
        <Shimmer size="lg" every="2.4s" className="px-4">
          Upgrade to Pro
        </Shimmer>
      </div>
    ),
  },
  {
    slug: "ripple",
    title: "Ripple",
    category: "button",
    prompt: "Add a ripple that spreads from where I press the button",
    demo: (
      <div className="flex justify-center gap-3">
        <Ripple size="lg" className="px-4">
          Press me
        </Ripple>
        <Ripple size="lg" variant="outline" className="px-4">
          Or me, a few times
        </Ripple>
      </div>
    ),
  },
  {
    slug: "arrow-nudge",
    title: "Arrow nudge",
    category: "button",
    prompt: "Make the arrow on the Learn more links slide through on hover",
    demo: (
      <div className="flex items-center justify-center gap-4">
        <Button size="lg" variant="outline">
          Learn more <ArrowNudge />
        </Button>
        <Button variant="link">
          Read the docs <ArrowNudge />
        </Button>
      </div>
    ),
  },
  {
    slug: "loading-success",
    title: "Loading to success",
    category: "button",
    prompt: "Show a spinner on the submit button while it saves, then a check mark",
    demo: (
      <div className="flex justify-center">
        <LoadingSuccessDemo />
      </div>
    ),
  },
  {
    slug: "glow-border",
    title: "Glow border",
    category: "button",
    prompt: "Put a slowly rotating glow around the border of the main button",
    demo: (
      <div className="flex justify-center">
        <GlowBorder>
          <Button
            size="lg"
            variant="outline"
            className="border-transparent bg-background px-4 dark:bg-background"
          >
            Try the new editor
          </Button>
        </GlowBorder>
      </div>
    ),
  },
];
