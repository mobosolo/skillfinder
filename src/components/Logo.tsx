import logoImage from "figma:asset/ca94d32fffcfb61b9f4413226a39a1e3a389adb6.png";

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function Logo({ className = "", showText = true, size = 'md' }: LogoProps) {
  const sizeClasses = {
    sm: 'h-10',
    md: 'h-14',
    lg: 'h-16',
    xl: 'h-20'
  };

  if (!showText) {
    return (
      <img 
        src={logoImage} 
        alt="SkillFinder Logo" 
        className={`${sizeClasses[size]} ${className}`}
      />
    );
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <img 
        src={logoImage} 
        alt="SkillFinder" 
        className={sizeClasses[size]}
      />
    </div>
  );
}
