import { ButtonHTMLAttributes, ReactNode } from "react";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}

const Button = ({
  children,
  type = "button",
  onClick,
  className,
  ...rest
}: Props) => {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`active:scale-[.98] active:duration-75 hover:scale-[1.01] ease-in-out transition-all rounded-lg text-lg cursor-pointer ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

export default Button;
