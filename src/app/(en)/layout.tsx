import { Document, metadataFor, viewport } from "@/lib/document";

export { viewport };
export const metadata = metadataFor("en");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Document lang="en">{children}</Document>;
}
