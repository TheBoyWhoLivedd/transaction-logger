import LogoImg from "../../../../assets/logo.png";

type LogoProps = {
  className?: string;
};

export const Logo = ({ className }: LogoProps) => (
  <img
    src={LogoImg}
    alt="Logo"
    className={className}
  />
);
