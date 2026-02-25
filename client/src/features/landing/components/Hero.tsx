import clsx from "clsx";

interface HeroProps {
  children: React.ReactNode;
}

interface HeroElementProps {
  children: React.ReactNode;
  className?: string;
}

export const HeroTitle = ({ children, className }: HeroElementProps) => {
  return (
    <h1 className={clsx("text-gradient my-6 text-6xl md:text-8xl", className)}>
      {children}
    </h1>
  );
};

export const HeroSubtitle = ({ children, className }: HeroElementProps) => {
  return (
    <p className={clsx("mb-12 text-[1.8rem] text-gray-300 md:text-[2.2rem]", className)}>
      {children}
    </p>
  );
};

export const Hero = ({ children }: HeroProps) => {
  return <div className="text-center">{children}</div>;
};

