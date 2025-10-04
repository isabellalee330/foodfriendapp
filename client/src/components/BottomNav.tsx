import { HomeIcon, SearchIcon, UserIcon, HeartIcon } from "lucide-react";
import { useLocation, Link } from "wouter";

const navItems = [
  { id: 1, label: "Home", icon: HomeIcon, path: "/" },
  { id: 2, label: "Search", icon: SearchIcon, path: "/search" },
  { id: 3, label: "Favorites", icon: HeartIcon, path: "/favorites" },
  { id: 4, label: "Profile", icon: UserIcon, path: "/profile" },
];

export default function BottomNav() {
  const [location] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 flex items-center gap-2 px-2 h-20 bg-[#d1cfc9] border-t border-gray-300 z-50">
      {navItems.map((item) => {
        const isActive = location === item.path;
        return (
          <Link key={item.id} href={item.path}>
            <button className="flex flex-col items-center justify-center gap-1 pt-2 pb-3 flex-1 min-w-[70px]">
              <div
                className={`flex items-center justify-center w-14 h-8 rounded-2xl transition-colors ${
                  isActive ? "bg-[#d3dadc]" : ""
                }`}
              >
                <item.icon className="w-6 h-6 text-[#1c2e4a]" />
              </div>
              <span
                className={`text-center text-[#1c2e4a] text-xs leading-4 tracking-[0.5px] font-['Montserrat',sans-serif] ${
                  isActive ? "font-semibold" : "font-normal"
                }`}
              >
                {item.label}
              </span>
            </button>
          </Link>
        );
      })}
    </nav>
  );
}
