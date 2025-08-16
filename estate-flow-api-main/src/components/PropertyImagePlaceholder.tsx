import { Building } from "lucide-react";

interface PropertyImagePlaceholderProps {
  title?: string;
  className?: string;
}

const PropertyImagePlaceholder = ({
  title,
  className = "",
}: PropertyImagePlaceholderProps) => {
  return (
    <div
      className={`bg-estate-gray-light/50 flex items-center justify-center ${className}`}
    >
      <div className="text-center">
        <Building className="h-12 w-12 text-estate-blue/50 mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">
          {title ? `${title.substring(0, 20)}...` : "Property Image"}
        </p>
      </div>
    </div>
  );
};

export default PropertyImagePlaceholder;
