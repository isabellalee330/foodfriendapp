import { useQuery } from "@tanstack/react-query";
import { CheckIcon, AlertCircleIcon } from "lucide-react";
import { Separator } from "@/components/ui/separator";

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

export default function Home() {
  const { data: userAllergens = [] } = useQuery<string[]>({
    queryKey: ["allergens", DEMO_USER_ID],
    queryFn: async () => {
      const res = await fetch(`/api/user/${DEMO_USER_ID}/allergens`);
      if (!res.ok) throw new Error("Failed to fetch allergens");
      return res.json();
    },
  });

  const { data: menuItems = [], isLoading } = useQuery<MenuItem[]>({
    queryKey: ["menu", "today"],
    queryFn: async () => {
      const res = await fetch("/api/menu/today");
      if (!res.ok) throw new Error("Failed to fetch menu");
      return res.json();
    },
  });

  const isSafeForUser = (item: MenuItem) => {
    if (!item.allergens || item.allergens.length === 0) return true;
    if (userAllergens.length === 0) return true;
    
    return !item.allergens.some(allergen => 
      userAllergens.includes(allergen)
    );
  };

  const safeItems = menuItems.filter(isSafeForUser);
  const unsafeItems = menuItems.filter(item => !isSafeForUser(item));

  if (isLoading) {
    return (
      <div className="bg-[#d3dadc] min-h-screen flex items-center justify-center">
        <p className="text-xl">Loading menu...</p>
      </div>
    );
  }

  return (
    <div className="bg-[#d3dadc] min-h-screen pb-24">
      <header className="px-7 pt-6 pb-4">
        <h1 className="font-['Fredoka',sans-serif] font-semibold text-[#1c2e4a] text-4xl">
          Food Friend
        </h1>
        <p className="font-['Montserrat',sans-serif] text-[#1c2e4a] mt-2">
          Today's Menu
        </p>
      </header>

      <main>
        {safeItems.length > 0 && (
          <section className="mb-8">
            <h2 className="px-7 pt-6 pb-4 font-['Montserrat',sans-serif] font-semibold text-black text-2xl">
              Safe for you:
            </h2>
            <Separator className="bg-black/20" />

            {safeItems.map((item, index) => (
              <div key={item.id}>
                <button className="w-full flex items-center gap-6 px-7 py-4 hover:bg-black/5 transition-colors">
                  <div className="flex items-center justify-center w-10 h-10">
                    <div className="relative w-5 h-5 bg-[#009951] rounded-sm flex items-center justify-center">
                      <CheckIcon
                        className="w-6 h-6 text-white absolute"
                        strokeWidth={3}
                      />
                    </div>
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-['Montserrat',sans-serif] font-normal text-black text-xl">
                      {item.name}
                    </p>
                    <p className="font-['Montserrat',sans-serif] text-sm text-gray-600 mt-1">
                      {item.diningHallName}
                    </p>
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
                </button>
                {index < safeItems.length - 1 && <Separator className="bg-black/20" />}
              </div>
            ))}
            <Separator className="bg-black/20" />
          </section>
        )}

        {unsafeItems.length > 0 && (
          <section>
            <h2 className="px-7 pt-6 pb-4 font-['Montserrat',sans-serif] font-semibold text-black text-2xl">
              {userAllergens.length > 0 ? "Not safe for you:" : "All Items:"}
            </h2>
            <Separator className="bg-black/20" />

            {unsafeItems.map((item, index) => (
              <div key={item.id}>
                <button className="w-full flex items-center gap-6 px-7 py-4 hover:bg-black/5 transition-colors">
                  <div className="flex items-center justify-center w-10 h-10">
                    {userAllergens.length > 0 ? (
                      <AlertCircleIcon className="w-6 h-6 text-orange-600" />
                    ) : (
                      <div className="w-6 h-6 bg-gray-300 rounded-full" />
                    )}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-['Montserrat',sans-serif] font-normal text-black text-xl">
                      {item.name}
                    </p>
                    <p className="font-['Montserrat',sans-serif] text-sm text-gray-600 mt-1">
                      {item.diningHallName}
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
                  </div>
                </button>
                {index < unsafeItems.length - 1 && <Separator className="bg-black/20" />}
              </div>
            ))}
            <Separator className="bg-black/20" />
          </section>
        )}
      </main>
    </div>
  );
}
