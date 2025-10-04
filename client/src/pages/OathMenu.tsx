import {
  CheckIcon,
  ChevronRightIcon,
  SearchIcon,
  UserIcon,
} from "lucide-react";
import React from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

const safeItems = [
  { id: 1, name: "Cheese Pizza" },
  { id: 2, name: "Pepperoni Pizza" },
  { id: 3, name: "The Works" },
  { id: 4, name: "Build Your Own" },
];

const unsafeItems = [
  { id: 1, name: "All Salads" },
  { id: 2, name: "Tuscan Sausage" },
  { id: 3, name: "Spicy Mother Clucker" },
  { id: 4, name: "Bella" },
  { id: 5, name: "Farmer's Garden" },
  { id: 6, name: "Muffled Mushroom" },
];

const navItems = [
  { id: 1, label: "Explore", icon: null, active: true },
  { id: 2, label: "Search", icon: SearchIcon, active: false },
  { id: 3, label: "Profile", icon: UserIcon, active: false },
];

export const OathMenu = (): JSX.Element => {
  const [isDialogOpen, setIsDialogOpen] = React.useState(true);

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
          Oath Pizza
        </h1>
      </header>

      <main className="flex-1 flex flex-col">
        <section className="flex flex-col">
          <h2 className="px-[29px] pt-8 pb-4 [font-family:'Montserrat',Helvetica] font-semibold text-black text-2xl leading-7">
            Safe for you:
          </h2>
          <Separator className="bg-black/20" />

          {safeItems.map((item, index) => (
            <React.Fragment key={item.id}>
              <button className="flex items-center gap-[27px] px-7 py-4 hover:bg-black/5 transition-colors">
                <div className="flex items-center justify-center w-[38px] h-[30px]">
                  <div className="relative w-[18px] h-[18px] bg-[#009951] rounded-sm flex items-center justify-center">
                    <CheckIcon
                      className="w-6 h-6 text-white absolute"
                      strokeWidth={3}
                    />
                  </div>
                </div>
                <span className="flex-1 text-left [font-family:'Montserrat',Helvetica] font-normal text-black text-2xl leading-7">
                  {item.name}
                </span>
                <ChevronRightIcon className="w-[34px] h-[30px] text-black" />
              </button>
              {index < safeItems.length - 1 && (
                <Separator className="bg-black/20" />
              )}
            </React.Fragment>
          ))}
          <Separator className="bg-black/20" />
        </section>

        <section className="flex flex-col">
          <h2 className="px-[29px] pt-8 pb-4 [font-family:'Montserrat',Helvetica] font-semibold text-black text-2xl leading-7">
            Not safe for you:
          </h2>
          <Separator className="bg-black/20" />

          {unsafeItems.map((item, index) => (
            <React.Fragment key={item.id}>
              <button className="flex items-center gap-[27px] px-7 py-4 hover:bg-black/5 transition-colors">
                <div className="flex items-center justify-center w-6 h-6">
                  <div className="w-6 h-6 bg-[url(/figmaAssets/icon.svg)] bg-[100%_100%]" />
                </div>
                <span className="flex-1 text-left [font-family:'Montserrat',Helvetica] font-normal text-black text-2xl leading-7">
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
            </React.Fragment>
          ))}
          <Separator className="bg-black/20" />
        </section>
      </main>

      <nav className="flex items-start gap-2 px-2 h-[88px] bg-[#d1cfc9] mt-auto">
        {navItems.map((item) => (
          <button
            key={item.id}
            className="flex flex-col items-center justify-center gap-1 pt-3 pb-4 flex-1"
          >
            <div
              className={`flex items-center justify-center w-16 h-8 rounded-2xl ${
                item.active ? "bg-[#d3dadc]" : ""
              }`}
            >
              {item.icon && <item.icon className="w-6 h-6 text-[#1c2e4a]" />}
            </div>
            <span
              className={`text-center text-[#1c2e4a] text-[12px] leading-4 tracking-[0.5px] ${
                item.active
                  ? "font-m3-label-medium-prominent font-[number:var(--m3-label-medium-prominent-font-weight)]"
                  : "font-m3-label-medium font-[number:var(--m3-label-medium-font-weight)]"
              }`}
            >
              {item.label}
            </span>
          </button>
        ))}
      </nav>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-[303px] bg-white rounded-[15px] p-0 gap-0">
          <div className="px-[38px] pt-[27px] pb-6">
            <p className="[font-family:'Montserrat',Helvetica] font-bold text-black text-base text-center leading-normal">
              Oath offers vegan cheese for you! Make sure to select in the green
              options!
            </p>
          </div>
          <Separator className="bg-black/20" />
          <DialogFooter className="p-0 sm:justify-center">
            <Button
              variant="ghost"
              onClick={() => setIsDialogOpen(false)}
              className="w-full h-auto py-4 rounded-none [font-family:'Montserrat',Helvetica] font-normal text-black text-base hover:bg-black/5"
            >
              Okay
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="absolute inset-0 bg-[#d9d9d980] pointer-events-none" />
    </div>
  );
};
