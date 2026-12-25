import { DepthThread } from "@/components/depth-thread";

export default function DeepScrollingLayout({ children }: LayoutProps<"/deep-scrolling">) {
  return (
    <>
      <DepthThread />
      {children}
    </>
  );
}
