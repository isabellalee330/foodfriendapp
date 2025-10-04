import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";

const DEMO_USER_ID = "demo-user";

const COMMON_ALLERGENS = [
  "Dairy", "Eggs", "Gluten", "Nuts", "Peanuts", 
  "Shellfish", "Soy", "Fish", "None"
];

const DIETARY_PREFERENCES = [
  "Vegan", "Vegetarian", "Gluten-Free", 
  "Halal", "Kosher", "Pescatarian"
];

export default function Profile() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedAllergens, setSelectedAllergens] = useState<string[]>([]);
  const [selectedPreferences, setSelectedPreferences] = useState<string[]>([]);

  const { data: userAllergens = [] } = useQuery<string[]>({
    queryKey: ["allergens", DEMO_USER_ID],
    queryFn: async () => {
      const res = await fetch(`/api/user/${DEMO_USER_ID}/allergens`);
      if (!res.ok) throw new Error("Failed to fetch allergens");
      const data = await res.json();
      setSelectedAllergens(data);
      return data;
    },
  });

  const { data: userPreferences = [] } = useQuery<string[]>({
    queryKey: ["preferences", DEMO_USER_ID],
    queryFn: async () => {
      const res = await fetch(`/api/user/${DEMO_USER_ID}/preferences`);
      if (!res.ok) throw new Error("Failed to fetch preferences");
      const data = await res.json();
      setSelectedPreferences(data);
      return data;
    },
  });

  const allergensMutation = useMutation({
    mutationFn: async (allergens: string[]) => {
      const res = await fetch(`/api/user/${DEMO_USER_ID}/allergens`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ allergens }),
      });
      if (!res.ok) throw new Error("Failed to update allergens");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allergens", DEMO_USER_ID] });
      queryClient.invalidateQueries({ queryKey: ["menu"] });
      toast({
        title: "Allergens updated",
        description: "Your allergen preferences have been saved.",
      });
    },
  });

  const preferencesMutation = useMutation({
    mutationFn: async (preferences: string[]) => {
      const res = await fetch(`/api/user/${DEMO_USER_ID}/preferences`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferences }),
      });
      if (!res.ok) throw new Error("Failed to update preferences");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["preferences", DEMO_USER_ID] });
      toast({
        title: "Preferences updated",
        description: "Your dietary preferences have been saved.",
      });
    },
  });

  const toggleAllergen = (allergen: string) => {
    setSelectedAllergens(prev => 
      prev.includes(allergen) 
        ? prev.filter(a => a !== allergen)
        : [...prev, allergen]
    );
  };

  const togglePreference = (preference: string) => {
    setSelectedPreferences(prev => 
      prev.includes(preference)
        ? prev.filter(p => p !== preference)
        : [...prev, preference]
    );
  };

  const handleSave = () => {
    allergensMutation.mutate(selectedAllergens);
    preferencesMutation.mutate(selectedPreferences);
  };

  return (
    <div className="bg-[#d3dadc] min-h-screen pb-24">
      <header className="px-7 pt-6 pb-4">
        <h1 className="font-['Fredoka',sans-serif] font-semibold text-[#1c2e4a] text-4xl">
          My Profile
        </h1>
        <p className="font-['Montserrat',sans-serif] text-[#1c2e4a] mt-2">
          Set your dietary preferences
        </p>
      </header>

      <main className="px-7">
        <section className="mb-8">
          <h2 className="font-['Montserrat',sans-serif] font-semibold text-black text-2xl mb-4">
            My Allergens
          </h2>
          <div className="bg-white rounded-lg p-4 space-y-3">
            {COMMON_ALLERGENS.map((allergen) => (
              <div key={allergen} className="flex items-center space-x-3">
                <Checkbox
                  id={`allergen-${allergen}`}
                  checked={selectedAllergens.includes(allergen)}
                  onCheckedChange={() => toggleAllergen(allergen)}
                />
                <label
                  htmlFor={`allergen-${allergen}`}
                  className="font-['Montserrat',sans-serif] text-base cursor-pointer flex-1"
                >
                  {allergen}
                </label>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-['Montserrat',sans-serif] font-semibold text-black text-2xl mb-4">
            Dietary Preferences
          </h2>
          <div className="bg-white rounded-lg p-4 space-y-3">
            {DIETARY_PREFERENCES.map((preference) => (
              <div key={preference} className="flex items-center space-x-3">
                <Checkbox
                  id={`pref-${preference}`}
                  checked={selectedPreferences.includes(preference)}
                  onCheckedChange={() => togglePreference(preference)}
                />
                <label
                  htmlFor={`pref-${preference}`}
                  className="font-['Montserrat',sans-serif] text-base cursor-pointer flex-1"
                >
                  {preference}
                </label>
              </div>
            ))}
          </div>
        </section>

        <Button
          onClick={handleSave}
          disabled={allergensMutation.isPending || preferencesMutation.isPending}
          className="w-full bg-[#1c2e4a] hover:bg-[#2d4a6f] text-white py-6 text-lg font-['Montserrat',sans-serif]"
        >
          {allergensMutation.isPending || preferencesMutation.isPending ? "Saving..." : "Save Preferences"}
        </Button>
      </main>
    </div>
  );
}
