import { Image, isImageWithAsset } from "next-sanity/image";
import { urlFor } from "@/sanity/lib/image";
import type { Picture as PictureValue } from "@/sanity/types";

type PictureProps = {
  picture: PictureValue;
  /** Width and height. Without them, the picture keeps its own proportions. */
  ratio?: [number, number];
  sizes: string;
  /** Loads the picture at once, where it is the first thing on the page. */
  isFirst?: boolean;
  /** Leaves the picture out for screen readers, where the same picture is described somewhere else. */
  isDecorative?: boolean;
};

/** A picture from Sanity, as it was uploaded: no color, contrast, or grain is changed. */
export function Picture({ picture, ratio, sizes, isFirst, isDecorative }: PictureProps) {
  if (!isImageWithAsset(picture)) return null;
  const url = ratio ? urlFor(picture).width(1920).height(Math.round((1920 * ratio[1]) / ratio[0])) : urlFor(picture);
  return <Image src={url.url()} alt={isDecorative ? "" : picture.alt ?? ""} sizes={sizes} quality={90} preload={isFirst} />;
}
