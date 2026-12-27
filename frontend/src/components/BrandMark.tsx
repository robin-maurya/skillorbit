import Image from "next/image";

export default function BrandMark({ size = 32 }: { size?: number }) {
  return <Image src="/skillorbit-mark.svg" alt="" width={size} height={size} className="shrink-0" />;
}
