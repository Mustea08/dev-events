export interface EventItem {
  title: string;
  image: string;
  slug: string;
  location: string;
  date: string;
  time: string;
}

export const events: EventItem[] = [
  {
    title: "React Conf 2027",
    image: "/images/event1.png",
    slug: "react-conf-2027",
    location: "Henderson, NV",
    date: "May 15, 2027",
    time: "9:00 AM PDT",
  },
  {
    title: "Next.js Conf",
    image: "/images/event2.png",
    slug: "nextjs-conf",
    location: "San Francisco, CA",
    date: "October 22, 2027",
    time: "10:00 AM PDT",
  },
  {
    title: "ETHGlobal London Hackathon",
    image: "/images/event3.png",
    slug: "ethglobal-london-hackathon",
    location: "London, UK",
    date: "March 14, 2027",
    time: "8:30 AM GMT",
  },
  {
    title: "KubeCon + CloudNativeCon Europe",
    image: "/images/event4.png",
    slug: "kubecon-cloudnativecon-europe",
    location: "Amsterdam, Netherlands",
    date: "April 2, 2027",
    time: "9:00 AM CEST",
  },
  {
    title: "JSNation",
    image: "/images/event5.png",
    slug: "jsnation",
    location: "Amsterdam, Netherlands",
    date: "June 12, 2027",
    time: "9:30 AM CEST",
  },
  {
    title: "AI Engineer World's Fair",
    image: "/images/event6.png",
    slug: "ai-engineer-worlds-fair",
    location: "San Francisco, CA",
    date: "June 25, 2027",
    time: "8:00 AM PDT",
  },
];
