import { ArrowRight, Star, Shield, Zap } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ui/ProductCard";
import { ServiceCard } from "@/components/ui/ServiceCard";
import { products as staticProducts, services } from "@/lib/data";
import heroImage from "@assets/generated_images/futuristic_tech_store_hero_background.png";
import type { Product, ProductSpecs } from "@shared/schema";

export default function Home() {
  const { data: dbProducts } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    queryFn: async () => {
      const res = await fetch("/api/products");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const products = dbProducts && dbProducts.length > 0 
    ? dbProducts.map(p => ({
        id: p.id,
        name: p.name,
        brand: p.brand,
        price: p.price / 100,
        category: p.category,
        image: p.image,
        condition: p.condition,
        specs: p.specs as ProductSpecs,
        inStock: p.inStock,
      }))
    : staticProducts;

  const featuredProducts = products.slice(0, 4);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero Section */}
      <section className="relative py-24 md:py-32 border-b border-border">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl space-y-8">
            <span className="text-xs uppercase tracking-widest text-muted-foreground font-mono">
              Club Laptops & Hardware
            </span>
            <h1 className="text-4xl md:text-6xl font-sans font-bold tracking-tight text-foreground leading-[1.1]">
              Professional hardware. <br />
              Expert service.
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed max-w-xl">
              Curated high-performance laptops, precision component upgrades, and professional technical repair services.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link href="/shop">
                <Button size="lg" className="rounded-md px-6 font-medium bg-primary text-primary-foreground hover:bg-primary/90">
                  Explore Catalog <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/services">
                <Button size="lg" variant="outline" className="rounded-md px-6 font-medium border-border text-foreground hover:bg-secondary">
                  Book Repair Service
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Banner */}
      <section className="border-b border-border bg-card/50">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2">
              <h3 className="font-semibold text-base text-foreground">Official Warranty</h3>
              <p className="text-sm text-muted-foreground">Certified authentic dealer for all major laptop brands.</p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-base text-foreground">Precision Diagnostics</h3>
              <p className="text-sm text-muted-foreground">Advanced hardware testing and transparent repair pricing.</p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-base text-foreground">Member Benefits</h3>
              <p className="text-sm text-muted-foreground">Exclusive discounts and priority support for club members.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 container mx-auto px-4">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-2xl font-bold tracking-tight mb-1">Featured Hardware</h2>
            <p className="text-sm text-muted-foreground">Hand-picked performance laptops and gear</p>
          </div>
          <Link href="/shop">
            <Button variant="ghost" className="text-sm text-muted-foreground hover:text-foreground">View All <ArrowRight className="ml-2 h-4 w-4" /></Button>
          </Link>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      </section>

      {/* Services Section */}
      <section className="py-24 border-t border-border bg-card/30">
        <div className="container mx-auto px-4">
          <div className="max-w-xl mb-16">
            <h2 className="text-2xl font-bold tracking-tight mb-2">Technical Services</h2>
            <p className="text-sm text-muted-foreground">
              Professional maintenance, custom upgrades, and diagnostic consultations.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {services.slice(0, 2).map((service) => (
              <ServiceCard 
                key={service.id} 
                {...service} 
                link="/services"
                isConsultation={service.id === "consult"}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
