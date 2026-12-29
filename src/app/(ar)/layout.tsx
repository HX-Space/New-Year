import { Document, metadataFor, viewport } from "@/lib/document";

export { viewport };
export const metadata = metadataFor("ar");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Document lang="ar">{children}</Document>;
}
