import { Header } from '@/components/ddns/header';
import { MyDomains } from '@/components/ddns/my-domains';
import { ResolverCard } from '@/components/ddns/resolver-card';

export default function Home() {
  return (
    <div className="relative min-h-screen w-full bg-gradient-to-br from-background via-slate-900/50 to-background">
      <div className="absolute inset-0 bg-[url(/grid.svg)] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]"></div>
      <Header />
      <main className="container mx-auto flex min-h-screen flex-col items-center justify-center gap-8 p-4 pt-24">
        <ResolverCard />
        <MyDomains />
      </main>
    </div>
  );
}
