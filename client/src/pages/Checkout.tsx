import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Trash2, Minus, Plus, ShoppingBag, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useCart } from "@/lib/cart";

const checkoutSchema = z.object({
  customerName: z.string().min(2, "Name is required"),
  customerEmail: z.string().email("Invalid email address"),
  customerPhone: z.string().min(10, "Phone number is required"),
  shippingAddress: z.string().min(10, "Please enter a complete shipping address"),
});

export default function Checkout() {
  const { items, updateQuantity, removeItem, clearCart, totalPrice } = useCart();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discountPercent: number; description: string } | null>(null);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  const discountedTotal = appliedCoupon 
    ? Math.max(0, totalPrice * (1 - appliedCoupon.discountPercent / 100))
    : totalPrice;

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setIsApplyingCoupon(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Invalid coupon");
      }
      const data = await res.json();
      setAppliedCoupon(data);
      toast({
        title: "Coupon Applied!",
        description: `${data.description} (${data.discountPercent}% off)`,
      });
      setCouponInput("");
    } catch (error: any) {
      toast({
        title: "Invalid Coupon",
        description: error.message || "Could not apply coupon code.",
        variant: "destructive",
      });
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const form = useForm<z.infer<typeof checkoutSchema>>({
    resolver: zodResolver(checkoutSchema),
  });

  const orderMutation = useMutation({
    mutationFn: async (data: z.infer<typeof checkoutSchema>) => {
      const orderData = {
        ...data,
        items: items.map(item => ({
          id: item.id,
          name: item.name,
          brand: item.brand,
          price: item.price,
          quantity: item.quantity,
        })),
        couponCode: appliedCoupon ? appliedCoupon.code : undefined,
      };

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to place order");
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Order Placed Successfully!",
        description: "You'll receive a confirmation email shortly with your order details.",
      });
      clearCart();
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Order Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  function onSubmit(data: z.infer<typeof checkoutSchema>) {
    orderMutation.mutate(data);
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24">
        <div className="max-w-md mx-auto text-center">
          <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground mb-6" />
          <h1 className="text-2xl font-display font-bold mb-4">Your Cart is Empty</h1>
          <p className="text-muted-foreground mb-8">
            Looks like you haven't added any laptops to your cart yet.
          </p>
          <Link href="/shop">
            <Button size="lg">
              <ArrowLeft className="mr-2 h-4 w-4" /> Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-display font-bold mb-8">Checkout</h1>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Cart Items */}
          <div className="space-y-4">
            <h2 className="font-display font-bold text-xl mb-4">Your Cart ({items.length} items)</h2>
            
            {items.map((item) => (
              <Card key={item.id} className="border-border/50 bg-card/50">
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <div className="w-20 h-20 bg-secondary/20 rounded-lg overflow-hidden flex-shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                    </div>
                    <div className="flex-grow">
                      <p className="text-xs text-primary uppercase font-mono">{item.brand}</p>
                      <h3 className="font-bold">{item.name}</h3>
                      <p className="text-accent font-bold">${item.price.toLocaleString()}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                         className="h-8 w-8 text-destructive"
                         aria-label={`Remove ${item.name} from cart`}
                         onClick={() => removeItem(item.id)}
                        data-testid={`button-remove-${item.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <div className="flex items-center gap-2">
                        <Button 
                          variant="outline" 
                          size="icon" 
                           className="h-8 w-8"
                           aria-label={`Decrease ${item.name} quantity`}
                           onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          data-testid={`button-decrease-${item.id}`}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                         <span className="w-8 text-center font-mono" aria-label={`${item.name} quantity`} aria-live="polite">{item.quantity}</span>
                        <Button 
                          variant="outline" 
                          size="icon" 
                           className="h-8 w-8"
                           aria-label={`Increase ${item.name} quantity`}
                           onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          data-testid={`button-increase-${item.id}`}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            <Card className="border-border/50 bg-secondary/10">
              <CardContent className="p-4 space-y-4">
                <div className="flex gap-2">
                  <Input 
                    placeholder="Coupon Code (e.g. WELCOME10)" 
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    data-testid="input-coupon"
                  />
                  <Button 
                    variant="outline" 
                    onClick={handleApplyCoupon}
                    disabled={isApplyingCoupon || !couponInput.trim()}
                    data-testid="button-apply-coupon"
                  >
                    Apply
                  </Button>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between items-center text-sm text-green-400 bg-green-500/10 p-2 rounded border border-green-500/20">
                    <span>Applied: {appliedCoupon.code} ({appliedCoupon.discountPercent}% off)</span>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-auto p-0 text-destructive hover:bg-transparent"
                      onClick={() => setAppliedCoupon(null)}
                      data-testid="button-remove-coupon"
                    >
                      Remove
                    </Button>
                  </div>
                )}
                <div className="flex justify-between items-center text-lg font-bold pt-2 border-t border-border/50">
                  <span>Total</span>
                  <div className="text-right">
                    {appliedCoupon && (
                      <span className="text-sm line-through text-muted-foreground mr-2">${totalPrice.toLocaleString()}</span>
                    )}
                    <span className="text-accent">${discountedTotal.toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Checkout Form */}
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm h-fit">
            <CardHeader>
              <CardTitle>Shipping Information</CardTitle>
              <CardDescription>Enter your details to complete the order</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="customerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                           <Input placeholder="John Doe" autoComplete="name" data-testid="input-checkout-name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="customerEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                           <Input type="email" inputMode="email" placeholder="john@example.com" autoComplete="email" data-testid="input-checkout-email" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="customerPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl>
                           <Input type="tel" inputMode="tel" placeholder="(555) 123-4567" autoComplete="tel" data-testid="input-checkout-phone" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="shippingAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Shipping Address</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="123 Main St, City, State, ZIP" 
                            className="resize-none"
                            data-testid="textarea-checkout-address"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Separator />

                  <Button 
                    type="submit" 
                    className="w-full" 
                    size="lg"
                    disabled={orderMutation.isPending}
                    data-testid="button-place-order"
                  >
                    {orderMutation.isPending ? "Processing..." : `Place Order - $${discountedTotal.toLocaleString()}`}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
