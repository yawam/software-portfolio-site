import Image from "next/image";

// Displays logos for primary stacks and additional proficiencies
const topStacks = [
  {
    src: "/logos/next-js.svg",
    alt: "Next.js Logo",
  },
  {
    src: "/logos/typescript.svg",
    alt: "TypeScript logo",
  },
  {
    src: "/logos/react-js.svg",
    alt: "React.js Logo",
  },
  {
    src: "https://utfs.io/f/bba1915f-4cd2-4e1b-a979-2d93f4559671-wf79eu.png",
    alt: "MySql Logo",
  },
];

const stacks = [
  {
    src: "/logos/node-js.svg",
    alt: "Node.js logo",
  },
  {
    src: "https://axl8uyhwd5.ufs.sh/f/7dF6fxvLS6wZlqaLc5Ak0Q9EUqhDuix7O25SMdpCnayNmABv",
    alt: "Express.js Logo",
  },
  {
    src: "/logos/python.svg",
    alt: "Python Logo",
  },
  {
    src: "https://axl8uyhwd5.ufs.sh/f/7dF6fxvLS6wZ5RXizV16ZPxrU8Qhzq5sVkoAwO2mDCy9in1a",
    alt: "PostgreSql logo",
  },
  {
    src: "https://axl8uyhwd5.ufs.sh/f/7dF6fxvLS6wZaDAPAG1HSiQM8fmWC1Ao0eglLJH2u6DsEIBO",
    alt: "Javascript Logo",
  },
  {
    src: "https://axl8uyhwd5.ufs.sh/f/7dF6fxvLS6wZGlUUqqZbXma3zwk7UgON4qDFE0PeMdK9B15J",
    alt: "HTML Logo",
  },
  {
    src: "https://axl8uyhwd5.ufs.sh/f/7dF6fxvLS6wZDZskqVlbd1KlyvE9xsSm0GQYiwfpugVjJcoe",
    alt: "CSS Logo",
  },
  {
    src: "/logos/tailwind.svg",
    alt: "Tailwind Logo",
  },
  {
    src: "/logos/supabase.svg",
    alt: "Supabase Logo",
  },

  {
    src: "/logos/prisma.svg",
    alt: "Prisma Logo",
  },
  {
    src: "https://utfs.io/f/852c8410-5819-4e5f-b855-751cbf4fbe17-qn2wzh.png",
    alt: "C# Logo",
  },
  {
    src: "https://axl8uyhwd5.ufs.sh/f/7dF6fxvLS6wZa00q31HSiQM8fmWC1Ao0eglLJH2u6DsEIBOd",
    alt: "C++ Logo",
  },
  {
    src: "https://axl8uyhwd5.ufs.sh/f/7dF6fxvLS6wZM5ODB7pgNJHuPdAw3BvEbFKkGfcqzlI5hr7T",
    alt: "C Logo",
  },
];
export default function TechStacks() {
  return (
    <div className="flex h-[500px] w-full flex-col md:w-[50%]">
      <h2 id="stacks" className="justify-start text-2xl">
        Stacks and Techs
      </h2>
      <div className="flex h-[500px] w-full flex-col justify-start rounded-2xl bg-neutral-900/50 p-2 shadow-2xl">
        <h2 className="text-center text-2xl">Top Stacks</h2>
        <div className="flex flex-wrap justify-center gap-4 py-2">
          {topStacks.map((stack, key) => (
            <div
              key={key}
              className="relative h-[100px] w-[150px] flex-shrink-0 overflow-hidden rounded-xl bg-neutral-900/20 py-4 shadow-2xl"
            >
              <Image
                alt={stack.alt}
                src={stack.src}
                fill
                style={{ objectFit: "contain" }}
                className="py-2"
              />
            </div>
          ))}
        </div>
        <h2 className="text-center text-2xl">Other Proficiencies</h2>
        <div className="flex flex-wrap justify-center gap-4 overflow-y-auto">
          {stacks.map((stack, key) => (
            <div
              key={key}
              className="relative h-[100px] w-[150px] flex-shrink-0 overflow-hidden rounded-xl bg-neutral-900/20 py-4 shadow-2xl"
            >
              <Image
                alt={stack.alt}
                src={stack.src}
                fill
                style={{ objectFit: "contain" }}
                className="py-2"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
