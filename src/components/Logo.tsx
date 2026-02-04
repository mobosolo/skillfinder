import logoImage from "figma:asset/ca94d32fffcfb61b9f4413226a39a1e3a389adb6.png";

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function Logo({ className = "", showText = true, size = 'md' }: LogoProps) {
  const sizeClasses = {
    sm: 'h-8',
    md: 'h-10',
    lg: 'h-12',
    xl: 'h-16'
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
