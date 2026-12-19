import { Globe, Lock } from "lucide-react";
import type { IconType } from "react-icons";
import {
  FaInstagram,
  FaTiktok,
  FaFacebook,
  FaSoundcloud,
  FaDeezer,
  FaYoutube,
  FaThreads,
  FaOdnoklassniki,
  FaXTwitter,
  FaSteam,
  FaSnapchat,
  FaReddit,
  FaSpotify,
  FaDiscord,
  FaMixcloud,
  FaTwitch,
  FaQuora,
  FaTelegram,
  FaWhatsapp,
  FaLinkedin,
  FaPinterest,
  FaVk,
  FaDailymotion,
  FaTumblr,
  FaVimeo,
  FaImdb,
  FaBehance,
} from "react-icons/fa6";
import {
  SiGooglemaps,
  SiKick,
  SiTripadvisor,
  SiShazam,
  SiAudiomack,
  SiClubhouse,
  SiReverbnation,
  SiTidal,
  SiTrustpilot,
  SiShopee,
} from "react-icons/si";
const logos: Record<string, IconType> = {
  instagram: FaInstagram,
  tiktok: FaTiktok,
  facebook: FaFacebook,
  soundcloud: FaSoundcloud,
  deezer: FaDeezer,
  youtube: FaYoutube,
  threads: FaThreads,
  "ok-ru": FaOdnoklassniki,
  "x-twitter": FaXTwitter,
  twitter: FaXTwitter,
  x: FaXTwitter,
  steam: FaSteam,
  snapchat: FaSnapchat,
  reddit: FaReddit,
  spotify: FaSpotify,
  discord: FaDiscord,
  mixcloud: FaMixcloud,
  twitch: FaTwitch,
  quora: FaQuora,
  telegram: FaTelegram,
  whatsapp: FaWhatsapp,
  linkedin: FaLinkedin,
  pinterest: FaPinterest,
  vk: FaVk,
  dailymotion: FaDailymotion,
  tumblr: FaTumblr,
  vimeo: FaVimeo,
  imdb: FaImdb,
  behance: FaBehance,
  "google-maps": SiGooglemaps,
  kick: SiKick,
  tripadvisor: SiTripadvisor,
  shazam: SiShazam,
  audiomack: SiAudiomack,
  clubhouse: SiClubhouse,
  reverbnation: SiReverbnation,
  tidal: SiTidal,
  trustpilot: SiTrustpilot,
  shopee: SiShopee,
};
const sites: Record<string, string> = {
  kwai: "kwai.com",
  coub: "coub.com",
  likee: "likee.video",
  trovo: "trovo.live",
};
export function Platform({ code: rawCode }: { code: string }) {
  const code = rawCode.trim().toLowerCase();
  const Icon = logos[code];
  return (
    <span aria-hidden className={"social " + code}>
      {Icon ? (
        <Icon size={17} />
      ) : sites[code] ? (
        <img
          referrerPolicy="no-referrer"
          width="21"
          height="21"
          alt={code.slice(0, 2)}
          src={"https://www.google.com/s2/favicons?sz=64&domain=" + sites[code]}
        />
      ) : code === "website" ? (
        <Globe />
      ) : code === "private" ? (
        <Lock />
      ) : (
        code.slice(0, 2).toUpperCase()
      )}
    </span>
  );
}
