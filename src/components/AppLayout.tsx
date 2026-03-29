import React from "react";
import BottomNav from "./BottomNav";
import { cn } from "@/lib/utils";

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
  showNav?: boolean;
}

const AppLayout = ({ children, title, showNav = true }: AppLayoutProps) => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col max-w-md mx-auto shadow-xl relative transition-colors duration-300">
      {title && (
        <header className="bg-[#FF6B00] text-white p-4 sticky top-0 z-40 shadow-md">
          <h1 className="text-xl font-bold text-center">{title}</h1>
        </header>
      )}
      <main className={cn("flex-1 p-4", showNav ? "pb-24" : "")}>
        {children}
      </main>
      {showNav && <BottomNav />}
    </div>
  );
};

export default AppLayout;