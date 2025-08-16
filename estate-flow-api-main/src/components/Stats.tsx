import { Card, CardContent } from "@/components/ui/card";
import { Building, Users, MapPin, Award } from "lucide-react";

const Stats = () => {
  const stats = [
    {
      icon: Building,
      value: "10,000+",
      label: "Properties Listed",
      description: "Active listings across the country"
    },
    {
      icon: Users,
      value: "50,000+",
      label: "Happy Clients",
      description: "Successful transactions completed"
    },
    {
      icon: MapPin,
      value: "200+",
      label: "Cities Covered",
      description: "Major metropolitan areas"
    },
    {
      icon: Award,
      value: "15+",
      label: "Years Experience",
      description: "Industry expertise and trust"
    }
  ];

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Trusted by Thousands
          </h2>
          <p className="text-lg text-muted-foreground">
            Our track record speaks for itself
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <Card key={index} className="text-center border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-estate-blue/10 mb-4">
                  <stat.icon className="h-8 w-8 text-estate-blue" />
                </div>
                <div className="text-3xl font-bold text-estate-blue mb-2">
                  {stat.value}
                </div>
                <div className="text-lg font-semibold mb-1">
                  {stat.label}
                </div>
                <div className="text-sm text-muted-foreground">
                  {stat.description}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;