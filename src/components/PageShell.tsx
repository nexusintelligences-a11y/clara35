import { useIsMobile } from "@/hooks/use-mobile";
import HeaderNavigation from "./HeaderNavigation";
import MobileHeader from "./MobileHeader";
import BottomNav from "./BottomNav";

interface PageShellProps {
  children: React.ReactNode;
}

const PageShell = ({ children }: PageShellProps) => {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <>
        <MobileHeader />
        <main className="pt-[calc(4rem+env(safe-area-inset-top))] pb-[calc(5rem+env(safe-area-inset-bottom))] min-h-screen">
          {children}
        </main>
        <BottomNav />
      </>
    );
  }

  return (
    <>
      <HeaderNavigation />
      <main className="pt-20 min-h-screen">
        {children}
      </main>
    </>
  );
};

export default PageShell;