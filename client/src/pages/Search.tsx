import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";

interface MenuItem {
  id: string;
  name: string;
  description: string;
  diningHallName: string;
  allergens: string[] | null;
  ingredients: string[] | null;
  dietaryTags: string[] | null;
}

const ALLERGEN_FILTERS = ["Dairy", "Eggs", "Gluten", "Nuts", "Shellfish", "Soy"];
const DIETARY_FILTERS = ["Vegan", "Vegetarian", "Gluten-Free", "Halal", "Kosher"];

export default function Search() {
  const [searchQuery, setSearchQuery] = useState("");
  const [allergenFilters, setAllergenFilters] = useState<string[]>([]);
  const [dietaryFilters, setDietaryFilters] = useState<string[]>([]);

  const { data: searchResults = [], isLoading } = useQuery<MenuItem[]>({
    queryKey: ["search", searchQuery, allergenFilters, dietaryFilters],
    queryFn: async () => {
      const params = new URLSearchParams({ q: searchQuery });
      if (allergenFilters.length > 0) {
        params.set("allergenFree", allergenFilters.join(","));
      }
      if (dietaryFilters.length > 0) {
        params.set("dietaryTags", dietaryFilters.join(","));
      }
      const res = await fetch(`/api/search?${params}`);
      if (!res.ok) throw new Error("Failed to search");
      return res.json();
    },
    enabled: searchQuery.length > 0 || allergenFilters.length > 0 || dietaryFilters.length > 0,
  });

  const toggleAllergenFilter = (allergen: string) => {
    setAllergenFilters(prev => 
      prev.includes(allergen)
        ? prev.filter(a => a !== allergen)
        : [...prev, allergen]
    );
  };

  const toggleDietaryFilter = (dietary: string) => {
    setDietaryFilters(prev => 
      prev.includes(dietary)
        ? prev.filter(d => d !== dietary)
        : [...prev, dietary]
    );
  };

  return (
    <div className="bg-[#d3dadc] min-h-screen pb-24">
      <header className="px-7 pt-6 pb-4">
        <h1 className="font-['Fredoka',sans-serif] font-semibold text-[#1c2e4a] text-4xl">
          Search
        </h1>
      </header>

      <main className="px-7">
        <div className="relative mb-6">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            type="text"
            placeholder="Search menu items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 py-6 text-base font-['Montserrat',sans-serif]"
          />
        </div>

        <section className="mb-6">
          <h2 className="font-['Montserrat',sans-serif] font-semibold text-black text-lg mb-3">
            Allergen-Free
          </h2>
          <div className="flex flex-wrap gap-2">
            {ALLERGEN_FILTERS.map((allergen) => (
              <label
                key={allergen}
                className={`flex items-center gap-2 px-3 py-2 rounded-full cursor-pointer transition-colors ${
                  allergenFilters.includes(allergen)
                    ? "bg-[#1c2e4a] text-white"
                    : "bg-white text-black"
                }`}
              >
                <Checkbox
                  checked={allergenFilters.includes(allergen)}
                  onCheckedChange={() => toggleAllergenFilter(allergen)}
                  className="hidden"
                />
                <span className="text-sm font-['Montserrat',sans-serif]">{allergen}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="mb-6">
          <h2 className="font-['Montserrat',sans-serif] font-semibold text-black text-lg mb-3">
            Dietary Tags
          </h2>
          <div className="flex flex-wrap gap-2">
            {DIETARY_FILTERS.map((dietary) => (
              <label
                key={dietary}
                className={`flex items-center gap-2 px-3 py-2 rounded-full cursor-pointer transition-colors ${
                  dietaryFilters.includes(dietary)
                    ? "bg-[#009951] text-white"
                    : "bg-white text-black"
                }`}
              >
                <Checkbox
                  checked={dietaryFilters.includes(dietary)}
                  onCheckedChange={() => toggleDietaryFilter(dietary)}
                  className="hidden"
                />
                <span className="text-sm font-['Montserrat',sans-serif]">{dietary}</span>
              </label>
            ))}
          </div>
        </section>

        {isLoading && (
          <p className="text-center text-gray-600 mt-8">Searching...</p>
        )}

        {!isLoading && searchResults.length > 0 && (
          <section className="mt-6">
            <h2 className="font-['Montserrat',sans-serif] font-semibold text-black text-xl mb-4">
              Results ({searchResults.length})
            </h2>
            <Separator className="bg-black/20 mb-2" />
            {searchResults.map((item, index) => (
              <div key={item.id}>
                <div className="py-4">
                  <h3 className="font-['Montserrat',sans-serif] font-semibold text-black text-lg">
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
                {index < searchResults.length - 1 && <Separator className="bg-black/20" />}
              </div>
            ))}
          </section>
        )}

        {!isLoading && searchQuery && searchResults.length === 0 && (
          <p className="text-center text-gray-600 mt-8">No results found</p>
        )}

        {!searchQuery && allergenFilters.length === 0 && dietaryFilters.length === 0 && (
          <p className="text-center text-gray-600 mt-8">
            Search for menu items or apply filters
          </p>
        )}
      </main>
    </div>
  );
}
