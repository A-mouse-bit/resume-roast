import HomeDemo from "@/components/home/HomeDemo";
import HomeHero from "@/components/home/HomeHero";
import { getHomeUser } from "@/lib/auth/app-user";

export default async function Home() {
  const user = await getHomeUser();

  return (
    <main>
      <HomeHero user={user} />
      <HomeDemo />
    </main>
  );
}
