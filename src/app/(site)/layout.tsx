import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { getUser } from "@/lib/auth";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  return (
    <div className="flex min-h-dvh flex-col">
      <Header loggedIn={Boolean(user)} />
      <main id="contenu" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
