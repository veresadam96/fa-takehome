import NavDefault from "@/components/nav/nav-default";
import NavMobile from "@/components/nav/nav-mobile";

export default function Home({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-dvh flex-col md:h-dvh md:flex-row md:overflow-hidden">
      <div className="hidden md:block md:flex">
        <NavDefault />
      </div>
      <main className="min-w-0 flex-1 p-6 md:overflow-y-auto md:p-12">
        {children}
      </main>
      <div className="md:hidden">
        <NavMobile />
      </div>
    </div>
  );
}
