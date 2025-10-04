import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { HeartIcon } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const DEMO_USER_ID = "demo-user";

interface MenuItem {
  id: string;
  name: string;
  description: string;
  diningHallName: string;
  allergens: string[] | null;
  ingredients: string[] | null;
  dietaryTags: string[] | null;
}

export default function Favorites() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: favorites = [], isLoading } = useQuery<MenuItem[]>({
    queryKey: ["favorites", DEMO_USER_ID],
    queryFn: async () => {
      const res = await fetch(`/api/user/${DEMO_USER_ID}/favorites`);
      if (!res.ok) throw new Error("Failed to fetch favorites");
      return res.json();
    },
  });

  const removeFavoriteMutation = useMutation({
    mutationFn: async (menuItemId: string) => {
      const res = await fetch(`/api/user/${DEMO_USER_ID}/favorites/${menuItemId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to remove favorite");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites", DEMO_USER_ID] });
      toast({
        title: "Removed from favorites",
        description: "This item has been removed from your favorites.",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="bg-[#d3dadc] min-h-screen flex items-center justify-center pb-24">
        <p className="text-xl">Loading favorites...</p>
      </div>
    );
  }

  return (
    <div className="bg-[#d3dadc] min-h-screen pb-24">
      <header className="px-7 pt-6 pb-4">
        <h1 className="font-['Fredoka',sans-serif] font-semibold text-[#1c2e4a] text-4xl">
          My Favorites
        </h1>
        <p className="font-['Montserrat',sans-serif] text-[#1c2e4a] mt-2">
          Your saved menu items
        </p>
      </header>

      <main>
        {favorites.length === 0 ? (
          <div className="flex flex-col items-center justify-center mt-16 px-7">
            <HeartIcon className="w-20 h-20 text-gray-400 mb-4" />
            <p className="font-['Montserrat',sans-serif] text-gray-600 text-center text-lg">
              No favorites yet
            </p>
            <p className="font-['Montserrat',sans-serif] text-gray-500 text-center mt-2">
              Start adding your favorite menu items!
            </p>
          </div>
        ) : (
          <section>
            <Separator className="bg-black/20" />
            {favorites.map((item, index) => (
              <div key={item.id}>
                <div className="px-7 py-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-['Montserrat',sans-serif] font-semibold text-black text-xl">
                        {item.name}
                      </h3>
                      <p className="font-['Montserrat',sans-serif] text-sm text-gray-600 mt-1">
                        {item.diningHallName}
                      </p>
                      <p className="font-['Montserrat',sans-serif] text-sm text-gray-700 mt-2">
                        {item.description}
                      </p>
                      {item.allergens && item.allergens.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {item.allergens.map(allergen => (
                            <span key={allergen} className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded">
                              {allergen}
                            </span>
                          ))}
                        </div>
                      )}
                      {item.dietaryTags && item.dietaryTags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {item.dietaryTags.map(tag => (
                            <span key={tag} className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFavoriteMutation.mutate(item.id)}
                      disabled={removeFavoriteMutation.isPending}
                      className="ml-4"
                    >
                      <HeartIcon className="w-6 h-6 fill-red-500 text-red-500" />
                    </Button>
                  </div>
                </div>
                {index < favorites.length - 1 && <Separator className="bg-black/20" />}
              </div>
            ))}
            <Separator className="bg-black/20" />
          </section>
        )}
      </main>
    </div>
  );
}
