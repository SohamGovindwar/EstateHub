import Header from "@/components/Header";
import PropertyForm from "@/components/PropertyForm";

const EditProperty = () => {
  return (
    <div className="min-h-screen bg-estate-gray-light/20">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <PropertyForm />
      </div>
    </div>
  );
};

export default EditProperty;