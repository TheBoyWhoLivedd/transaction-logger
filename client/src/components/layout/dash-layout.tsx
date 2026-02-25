import * as React from "react";
import { useAuth } from "@clerk/clerk-react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Header from "./header";

const DashLayout = () => {
  const { userId, isLoaded } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  React.useEffect(() => {
    if (isLoaded && !userId) {
      navigate(
        `/sign-in?redirect_url=${encodeURIComponent(
          `${location.pathname}${location.search}${location.hash}`
        )}`
      );
    }
  }, [isLoaded]);

  if (!isLoaded) return "Loading...";
  return (
    <>
      {/* <div className="h-[80px] md:pl-56 fixed inset-y-0 w-full z-50 bg-background">
        <Navbar />
      </div> */}
      <Header />

      {/* <div className="bg-background hidden md:block h-full w-56 flex-col fixed inset-y-0 z-50">
        <Sidebar />
      </div> */}
      <main className="px-3 lg:px-14">
        <Outlet />
      </main>
    </>
  );
};

export default DashLayout;
