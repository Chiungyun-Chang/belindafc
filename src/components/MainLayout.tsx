import { ReactNode } from "react";
import ArtistSidebar from "./ArtistSidebar";
import MobileHeader from "./MobileHeader";

interface MainLayoutProps {
  children: ReactNode;
}

const MainLayout = ({ children }: MainLayoutProps) => {
  return (
    <div className="min-h-screen bg-background">
      <ArtistSidebar />
      <MobileHeader />
      {/* Main content: full width on mobile with top padding for header, offset on desktop */}
      <main className="min-h-screen p-4 pt-20 md:pt-8 md:ms-80 md:p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
};

export default MainLayout;
