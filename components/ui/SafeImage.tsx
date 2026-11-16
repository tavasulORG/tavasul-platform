import Image, { type ImageProps } from "next/image";
import { canOptimize } from "@/lib/images";

/** next/image that falls back to the plain file for addresses outside the configured hosts. */
export function SafeImage(props: ImageProps) {
  const unoptimized = props.unoptimized ?? (typeof props.src === "string" ? !canOptimize(props.src) : false);
  // eslint-disable-next-line jsx-a11y/alt-text
  return <Image {...props} unoptimized={unoptimized} />;
}
