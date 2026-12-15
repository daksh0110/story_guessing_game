import { navigateTo, useHashRoute, type Route } from "@/hooks/useHashRoute";
import { useGameSocket } from "@/hooks/useGameSocket";
import SessionProvider from "@/context/SessionProvider";
import AppLayout from "@/components/layout/AppLayout";
import StatusCard from "@/components/layout/StatusCard";
import Button from "@/components/ui/Button";
import PhaserPartyHome from "@/screens/PhaserPartyHome";
import CreateLobbyScreen from "@/screens/CreateLobbyScreen";
import JoinLobbyScreen from "@/screens/JoinLobbyScreen";
import LobbyScreen from "@/screens/LobbyScreen";
import GameScreen from "@/screens/GameScreen";
import { LeaderboardScreen, PlayerProfileScreen, StoryGalleryScreen } from "@/screens/CommunityScreens";

function RouteScreen({ route }: { route: Route }) {
  switch (route.name) {
    case "home":
      return <PhaserPartyHome />;
    case "create":
      return <CreateLobbyScreen />;
    case "join":
      return <JoinLobbyScreen initialCode={route.code} />;
    case "lobby":
      return <LobbyScreen code={route.code} />;
    case "game":
      return <GameScreen code={route.code} />;
    case "leaderboard":
      return <LeaderboardScreen />;
    case "profile":
      return <PlayerProfileScreen />;
    case "gallery":
      return <StoryGalleryScreen />;
    case "notFound":
      return (
        <StatusCard
          title="Page not found"
          description="That link doesn't lead anywhere."
        >
          <Button onClick={() => navigateTo("/")}>Go to home</Button>
        </StatusCard>
      );
  }
}

export default function App() {
  const route = useHashRoute();
  useGameSocket();

  return (
    <SessionProvider>
      <AppLayout hideHeader={route.name === "join"}>
        <RouteScreen route={route} />
      </AppLayout>
    </SessionProvider>
  );
}
