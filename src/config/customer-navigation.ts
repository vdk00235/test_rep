import type { ElementType } from "react";
import { PiRobotDuotone } from "react-icons/pi";
import {
  ShoppingCart, Receipt, Files, Layers, WalletCards, ArrowLeftRight,
  Users, ArrowUpRight, Settings, Crown, Headphones, CircleHelp, Bell,
  Code, FileCode, Store, Gift, Dices, CreditCard, Smartphone,
  History, BookOpen, MessagesSquare, Info, ShieldCheck,
} from "lucide-react";

type CustomerNavigationLink = {
  route: string;
  icon: ElementType;
  visible: boolean;
};

type CustomerNavigationGroup = {
  id: string;
  title: [string, string, string, string];
  items: CustomerNavigationLink[];
};

// Set a link's visible property to false to hide it in both customer menus.
// This controls navigation visibility only. Direct URLs remain available.
export const customerNavigation: CustomerNavigationGroup[] = [
  {
    id: "main",
    title: ["روابط رئيسية", "Main links", "Navigation", "بەستەرە سەرەکییەکان"],
    items: [
      { route: "dashboard", icon: ShoppingCart, visible: true },
      { route: "orders", icon: Receipt, visible: true },
      { route: "massorder", icon: Files, visible: true },
      { route: "services", icon: Layers, visible: true },
      { route: "assistant", icon: PiRobotDuotone, visible: true },
    ],
  },
  {
    id: "finance",
    title: ["الرصيد والأرباح", "Balance & earnings", "Solde et gains", "باڵانس و قازانج"],
    items: [
      { route: "addfunds", icon: WalletCards, visible: true },
      { route: "transactions", icon: ArrowLeftRight, visible: true },
      { route: "affiliates", icon: Users, visible: true },
      { route: "withdraw", icon: ArrowUpRight, visible: true },
    ],
  },
  {
    id: "account",
    title: ["الحساب والدعم", "Account & support", "Compte et aide", "هەژمار و پشتگیری"],
    items: [
      { route: "account", icon: Settings, visible: true },
      { route: "account-level", icon: Crown, visible: true },
      { route: "support", icon: Headphones, visible: true },
      { route: "faq", icon: CircleHelp, visible: true },
      { route: "notifications", icon: Bell, visible: true },
    ],
  },
  {
    id: "business",
    title: ["أدوات الأعمال والمطورين", "Business & developer tools", "Outils professionnels", "ئامرازەکانی کار و گەشەپێدەران"],
    items: [
      { route: "child-panel", icon: Store, visible: true },
      { route: "api", icon: Code, visible: true },
      { route: "example", icon: FileCode, visible: true },
    ],
  },
  {
    id: "extras",
    title: ["المزيد", "More", "Plus", "زیاتر"],
    items: [
      { route: "gift", icon: Gift, visible: true },
      { route: "profit", icon: Dices, visible: true },
      { route: "cards", icon: CreditCard, visible: true },
      { route: "ios", icon: Smartphone, visible: true },
    ],
  },
  {
    id: "information",
    title: ["المعلومات والمستجدات", "Information & news", "Informations et actualités", "زانیاری و هەواڵەکان"],
    items: [
      { route: "updates", icon: History, visible: true },
      { route: "blog", icon: BookOpen, visible: true },
      { route: "client-reviews", icon: MessagesSquare, visible: true },
      { route: "aboutus", icon: Info, visible: true },
      { route: "termsofuse", icon: ShieldCheck, visible: true },
    ],
  },
];
