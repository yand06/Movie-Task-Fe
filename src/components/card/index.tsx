interface Props {
  color?: string;
  border?: string;
  children: React.ReactNode;
  shadow?: boolean;
  width?: string;
  className?: string;
  hover?: boolean;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
}

export const Card = ({
  color = "bg-gray-900",
  border = "border-gray-700",
  children,
  shadow = true,
  width = "w-52",
  className = "",
  hover = true,
  onClick,
}: Props) => {
  return (
    <div
      className={`
        ${width} 
        ${color} 
        ${border} 
        ${shadow ? "shadow-lg shadow-black/20" : ""} 
        ${hover ? "hover:scale-105 hover:shadow-xl hover:shadow-black/30" : ""} 
        ${className}
        rounded-lg overflow-hidden transition-all duration-300 ease-out
        border backdrop-blur-sm
      `}
      onClick={onClick}
    >
      {children}
    </div>
  );
};
