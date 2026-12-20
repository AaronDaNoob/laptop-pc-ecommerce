import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Star, CheckCircle, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import type { ProductReview } from "@shared/schema";

interface ProductReviewsSectionProps {
  productId: number;
}

export function ProductReviewsSection({ productId }: ProductReviewsSectionProps) {
  const { toast } = useToast();
  const [rating, setRating] = useState(5);
  const [authorName, setAuthorName] = useState("");
  const [comment, setComment] = useState("");
  const [verifiedPurchase, setVerifiedPurchase] = useState(true);

  const { data: reviews = [], isLoading } = useQuery<ProductReview[]>({
    queryKey: [`/api/products/${productId}/reviews`],
    queryFn: async () => {
      const res = await fetch(`/api/products/${productId}/reviews`);
      if (!res.ok) throw new Error("Failed to fetch reviews");
      return res.json();
    },
    enabled: !!productId,
  });

  const reviewMutation = useMutation({
    mutationFn: async (reviewData: { rating: number; authorName: string; comment: string; verifiedPurchase: boolean }) => {
      const res = await fetch(`/api/products/${productId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reviewData),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to submit review");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/products/${productId}/reviews`] });
      toast({
        title: "Review Submitted",
        description: "Thank you for sharing your feedback!",
      });
      setAuthorName("");
      setComment("");
      setRating(5);
    },
    onError: (error: Error) => {
      toast({
        title: "Submission Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !comment.trim()) {
      toast({
        title: "Missing fields",
        description: "Please enter your name and review comment.",
        variant: "destructive",
      });
      return;
    }
    reviewMutation.mutate({ rating, authorName, comment, verifiedPurchase });
  };

  const avgRating = reviews.length > 0 
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : "5.0";

  return (
    <div className="mt-16 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-secondary/20 p-6 rounded-xl border border-border/50">
        <div>
          <h2 className="text-2xl font-display font-bold flex items-center gap-2">
            <MessageSquare className="h-6 w-6 text-primary" /> Customer Reviews & Ratings
          </h2>
          <p className="text-muted-foreground mt-1">Real feedback from verified ClubLaptops tech enthusiasts.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-3xl font-display font-bold text-accent" data-testid="text-avg-rating">{avgRating} / 5.0</div>
            <div className="text-xs text-muted-foreground">{reviews.length} total reviews</div>
          </div>
          <div className="flex text-amber-400">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} className="h-5 w-5 fill-current" />
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Review List */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xl font-display font-semibold mb-4">Recent Feedback</h3>
          {isLoading ? (
            <p className="text-muted-foreground">Loading reviews...</p>
          ) : reviews.length === 0 ? (
            <Card className="border-border/50 bg-card/50">
              <CardContent className="p-8 text-center text-muted-foreground">
                No reviews yet. Be the first to share your experience with this model!
              </CardContent>
            </Card>
          ) : (
            reviews.map((rev) => (
              <Card key={rev.id} className="border-border/50 bg-card/50 backdrop-blur-sm">
                <CardContent className="p-6 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground" data-testid={`text-review-author-${rev.id}`}>{rev.authorName}</span>
                        {rev.verifiedPurchase && (
                          <Badge variant="outline" className="text-green-400 border-green-500/30 bg-green-500/10 text-xs flex items-center gap-1">
                            <CheckCircle className="h-3 w-3" /> Verified Purchase
                          </Badge>
                        )}
                      </div>
                      <div className="flex text-amber-400 mt-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star 
                            key={i} 
                            className={`h-4 w-4 ${i < rev.rating ? 'fill-current' : 'text-muted-foreground/30'}`} 
                          />
                        ))}
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed" data-testid={`text-review-comment-${rev.id}`}>
                    {rev.comment}
                  </p>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Write Review Form */}
        <div>
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm sticky top-24">
            <CardHeader>
              <CardTitle className="text-lg">Write a Review</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setRating(star)}
                        className={`p-1 text-amber-400 focus:outline-none ${star <= rating ? 'fill-current' : 'text-muted-foreground/30'}`}
                        data-testid={`button-star-${star}`}
                      >
                        <Star className="h-6 w-6" />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-1 block">Your Name</label>
                  <Input 
                    placeholder="Jane Smith"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    data-testid="input-review-name"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-1 block">Your Feedback</label>
                  <Textarea 
                    placeholder="Performance, build quality, battery life..."
                    className="resize-none h-24"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    data-testid="textarea-review-comment"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input 
                    type="checkbox" 
                    id="verified" 
                    checked={verifiedPurchase}
                    onChange={(e) => setVerifiedPurchase(e.target.checked)}
                    className="rounded border-border"
                  />
                  <label htmlFor="verified" className="text-xs text-muted-foreground cursor-pointer">
                    Mark as Verified Purchase
                  </label>
                </div>

                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={reviewMutation.isPending}
                  data-testid="button-submit-review"
                >
                  {reviewMutation.isPending ? "Submitting..." : "Post Review"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
