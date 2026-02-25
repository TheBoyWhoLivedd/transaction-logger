"use client";

import { Container } from "./Container";
import { Logo } from "./icons/logo";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

export const Header = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const html = document.querySelector("html");
    if (html) html.classList.toggle("overflow-hidden", isOpen);
  }, [isOpen]);

  useEffect(() => {
    const handleResize = () => setIsOpen(false);
    window.addEventListener("orientationchange", handleResize);
    window.addEventListener("resize", () => handleResize);
    return () => {
      window.removeEventListener("orientationchange", handleResize);
      window.removeEventListener("resize", handleResize);
    };
  }, [setIsOpen]);

  return (
    <header className="fixed top-0 left-0 z-10 w-full border-b border-gray-100 backdrop-blur-[12px]">
      <Container className="flex justify-between h-[48px]">
        <a href="" target="_blank" rel="noopener noreferrer" className="flex items-center text-lg">
          <Logo className="mr-2 h-[2.5rem] w-[12rem]" />
        </a>
        <div className="flex">
          <div className="flex justify-end h-full items-center">
            <Link to="/dash" className="mr-6 text-md">
              Log in
            </Link>
            <Link to="/dash" className="text-md">
              Sign up
            </Link>
          </div>
        </div>
      </Container>
    </header>
  );
};
