import { useQuery } from "@tanstack/react-query";
import { CheckIcon, ChevronRightIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogFooter, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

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
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    const hasSeenDialog = localStorage.getItem("hasSeenVeganDialog");
    if (!hasSeenDialog) {
      setIsDialogOpen(true);
    }
  }, []);

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    localStorage.setItem("hasSeenVeganDialog", "true");
  };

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

  const diningHallName = menuItems.length > 0 ? menuItems[0].diningHallName : "Oath Pizza";

  if (isLoading) {
    return (
      <div className="bg-[#d3dadc] min-h-screen flex items-center justify-center">
        <p className="text-xl">Loading menu...</p>
      </div>
    );
  }

  return (
    <div className="bg-[#d3dadc] overflow-hidden w-full min-w-[430px] min-h-[932px] relative flex flex-col">
      <header className="flex flex-col gap-3 px-7 pt-3 pb-0">
        <div className="flex items-center justify-between h-5">
          <div className="[font-family:'Roboto',Helvetica] font-semibold text-black text-base tracking-[1.12px]">
            10:12
          </div>
          <img
            className="w-[79.44px] h-[15.93px]"
            alt="Status indicators"
            src="/figmaAssets/group-27.png"
          />
        </div>

        <h1 className="[font-family:'Fredoka',Helvetica] font-semibold text-[#1c2e4a] text-4xl leading-[48px]">
          {diningHallName}
        </h1>
      </header>

      <main className="flex-1 flex flex-col">
        {safeItems.length > 0 && (
          <section className="flex flex-col">
            <h2 className="px-[29px] pt-8 pb-4 [font-family:'Montserrat',Helvetica] font-semibold text-black text-2xl leading-7">
              Safe for you:
            </h2>
            <Separator className="bg-black/20" />

            {safeItems.map((item, index) => (
              <div key={item.id}>
                <button 
                  className="w-full flex items-center gap-[27px] px-7 py-4 hover:bg-black/5 transition-colors"
                  data-testid={`button-safe-item-${item.id}`}
                >
                  <div className="flex items-center justify-center w-[38px] h-[30px]">
                    <div className="relative w-[18px] h-[18px] bg-[#009951] rounded-sm flex items-center justify-center">
                      <CheckIcon
                        className="w-6 h-6 text-white absolute"
                        strokeWidth={3}
                      />
                    </div>
                  </div>
                  <span 
                    className="flex-1 text-left [font-family:'Montserrat',Helvetica] font-normal text-black text-2xl leading-7"
                    data-testid={`text-item-name-${item.id}`}
                  >
                    {item.name}
                  </span>
                  <ChevronRightIcon className="w-[34px] h-[30px] text-black" />
                </button>
                {index < safeItems.length - 1 && (
                  <Separator className="bg-black/20" />
                )}
              </div>
            ))}
            <Separator className="bg-black/20" />
          </section>
        )}

        {unsafeItems.length > 0 && (
          <section className="flex flex-col">
            <h2 className="px-[29px] pt-8 pb-4 [font-family:'Montserrat',Helvetica] font-semibold text-black text-2xl leading-7">
              {userAllergens.length > 0 ? "Not safe for you:" : "All Items:"}
            </h2>
            <Separator className="bg-black/20" />

            {unsafeItems.map((item, index) => (
              <div key={item.id}>
                <button 
                  className="w-full flex items-center gap-[27px] px-7 py-4 hover:bg-black/5 transition-colors"
                  data-testid={`button-unsafe-item-${item.id}`}
                >
                  <div className="flex items-center justify-center w-6 h-6">
                    <div className="w-6 h-6 bg-[url(/figmaAssets/icon.svg)] bg-[100%_100%]" />
                  </div>
                  <span 
                    className="flex-1 text-left [font-family:'Montserrat',Helvetica] font-normal text-black text-2xl leading-7"
                    data-testid={`text-item-name-${item.id}`}
                  >
                    {item.name}
                  </span>
                  <img
                    className="w-[34px] h-[30px] object-cover"
                    alt="Arrow"
                    src="/figmaAssets/backarrow-icon-2.png"
                  />
                </button>
                {index < unsafeItems.length - 1 && (
                  <Separator className="bg-black/20" />
                )}
              </div>
            ))}
            <Separator className="bg-black/20" />
          </section>
        )}
      </main>

      <Dialog open={isDialogOpen} onOpenChange={handleDialogClose}>
        <DialogContent className="w-[303px] bg-white rounded-[15px] p-0 gap-0">
          <DialogTitle className="sr-only">Vegan Options Available</DialogTitle>
          <DialogDescription className="sr-only">Information about vegan options at the dining hall</DialogDescription>
          <div className="px-[38px] pt-[27px] pb-6">
            <p className="[font-family:'Montserrat',Helvetica] font-bold text-black text-base text-center leading-normal">
              {diningHallName} offers vegan options for you! Make sure to select from the green options!
            </p>
          </div>
          <Separator className="bg-black/20" />
          <DialogFooter className="p-0 sm:justify-center">
            <Button
              variant="ghost"
              onClick={handleDialogClose}
              className="w-full h-auto py-4 rounded-none [font-family:'Montserrat',Helvetica] font-normal text-black text-base hover:bg-black/5"
              data-testid="button-dialog-okay"
            >
              Okay
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
