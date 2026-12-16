import { PublicFooter, PublicHeader } from "@/components/public-header";
import { getSession } from "@/server/auth";

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  const session = await getSession();
  return (
    <>
      <PublicHeader signedIn={Boolean(session)} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
      <PublicFooter />
    </>
  );
}
