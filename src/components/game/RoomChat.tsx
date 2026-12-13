import { useEffect, useRef, useState, type FormEvent } from "react";
import clsx from "clsx";
import { RoomStatus, type Player } from "@/types/game";
import { useAppDispatch, useAppSelector } from "@/store";
import { addChatMessage } from "@/store/slices/gameSlice";
import {
  sendChatMessageSocket,
  socket,
  submitFinalGuessSocket,
} from "@/utils/socket";
import { createId } from "@/utils/id";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

type RoomChatProps = {
  roomCode: string;
  roomStatus: RoomStatus;
  currentPlayer?: Player;
};

export default function RoomChat({
  roomCode,
  roomStatus,
  currentPlayer,
}: RoomChatProps) {
  const dispatch = useAppDispatch();
  const messages = useAppSelector((state) => state.game.messages);
  const [text, setText] = useState("");
  const [submittingGuess, setSubmittingGuess] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef(text);
  const hasSubmittedGuessRef = useRef(false);

  const isGuesser = currentPlayer?.team === "guessers";
  const canSubmitGuess = roomStatus === RoomStatus.GUESSING && isGuesser;
  const isTeamScoped =
    roomStatus === RoomStatus.PLANNING ||
    roomStatus === RoomStatus.DRAWING ||
    roomStatus === RoomStatus.GUESSING;

  useEffect(() => {
    textRef.current = text;
  }, [text]);

  useEffect(() => {
    if (roomStatus !== RoomStatus.GUESSING) {
      hasSubmittedGuessRef.current = false;
    }
  }, [roomStatus]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  useEffect(() => {
    const handleRequestFinalGuess = () => {
      if (!canSubmitGuess || hasSubmittedGuessRef.current) return;
      const draft = textRef.current.trim();
      if (!draft) return;

      hasSubmittedGuessRef.current = true;
      submitFinalGuessSocket(roomCode, draft)
        .then((res) => {
          if (res?.success) {
            setText("");
            setFeedback("Final guess auto-submitted!");
          }
        })
        .catch(() => {});
    };

    socket.on("round.request_final_guess", handleRequestFinalGuess);
    return () => {
      socket.off("round.request_final_guess", handleRequestFinalGuess);
    };
  }, [canSubmitGuess, roomCode]);

  const handleSendChat = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || !currentPlayer) return;

    const msgId = createId();
    const numId = !isNaN(Number(currentPlayer.id))
      ? Number(currentPlayer.id)
      : undefined;

    // Optimistic local append (deduped if server echoes back with same id)
    dispatch(
      addChatMessage({
        id: msgId,
        kind: "chat",
        playerId: numId,
        senderName: currentPlayer.name,
        text: trimmed,
        sentAt: Date.now(),
      }),
    );

    sendChatMessageSocket(roomCode, {
      id: msgId,
      player_id: numId,
      name: currentPlayer.name,
      text: trimmed,
    });

    setText("");
    setFeedback(null);
  };

  const handleSubmitFinalGuess = async () => {
    const trimmed = text.trim();
    if (!trimmed || !canSubmitGuess || submittingGuess) return;

    setSubmittingGuess(true);
    setFeedback(null);

    try {
      const res = await submitFinalGuessSocket(roomCode, trimmed);
      if (!res?.success) {
        setFeedback(res?.message || "Could not submit final guess.");
        return;
      }

      hasSubmittedGuessRef.current = true;

      dispatch(
        addChatMessage({
          id: createId(),
          kind: "system",
          text: `${currentPlayer?.name ?? "Guesser"} proposed a final guess: "${trimmed}"`,
          sentAt: Date.now(),
        }),
      );
      setText("");
      setFeedback("Final guess submitted!");
    } catch {
      setFeedback("Could not submit final guess.");
    } finally {
      setSubmittingGuess(false);
    }
  };

  return (
    <Card className="flex flex-col gap-4 border-0 bg-white/90 shadow-[0_12px_40px_-30px_rgba(25,35,31,.35)]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-lg font-bold tracking-tight">The conversation</h2>
          <span
            className={clsx(
              "rounded-full px-2 py-0.5 text-[11px] font-semibold",
              isTeamScoped
                ? "bg-sun text-ink"
                : "bg-ink/5 text-muted",
            )}
          >
            {isTeamScoped ? "Team Only" : "Everyone"}
          </span>
        </div>
        {canSubmitGuess && (
          <span className="rounded-full bg-teal/15 px-2.5 py-0.5 text-xs font-semibold text-teal-dark">
            Guessing Open
          </span>
        )}
      </div>

      <div className="flex max-h-64 min-h-40 flex-col gap-2 overflow-y-auto rounded-2xl bg-paper p-3">
        {messages.length === 0 ? (
          <p className="my-auto text-center text-xs text-muted">
            Lobby events and chat messages will appear here.
          </p>
        ) : (
          messages.map((msg) => {
            if (msg.kind === "system") {
              return (
                <div
                  key={msg.id}
                  className="self-center rounded-full bg-ink/5 px-3 py-1 text-center text-xs italic text-muted"
                >
                  {msg.text}
                </div>
              );
            }

            const isMe =
              currentPlayer && String(msg.playerId) === currentPlayer.id;

            return (
              <div
                key={msg.id}
                className={clsx(
                  "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm shadow-sm",
                  isMe
                    ? "self-end bg-ink text-white"
                    : "self-start border border-ink/10 bg-white text-ink",
                )}
              >
                <p
                  className={clsx(
                    "text-[11px] font-semibold",
                    isMe ? "text-white/75" : "text-muted",
                  )}
                >
                  {isMe ? "You" : msg.senderName}
                </p>
                <p className="break-words">{msg.text}</p>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSendChat} className="flex flex-wrap gap-2">
        <input
          type="text"
          value={text}
          maxLength={300}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            canSubmitGuess
              ? "Chat or type your final guess…"
              : "Say something to the room…"
          }
          className="min-w-0 flex-1 rounded-xl border border-ink/10 bg-paper/40 px-4 py-3 text-sm outline-none transition focus:border-teal focus:bg-white focus:ring-4 focus:ring-teal/10"
        />
        <Button
          type="submit"
          variant="ghost"
          className="px-3.5 py-2 text-sm"
          disabled={!text.trim() || !currentPlayer}
        >
          Send
        </Button>

        {canSubmitGuess && (
          <Button
            type="button"
            variant="secondary"
            className="px-3.5 py-2 text-sm"
            disabled={!text.trim() || submittingGuess}
            onClick={handleSubmitFinalGuess}
          >
            {submittingGuess ? "Submitting…" : "Submit as Final Guess"}
          </Button>
        )}
      </form>

      {feedback && (
        <p className="text-xs font-medium text-teal-dark">{feedback}</p>
      )}
    </Card>
  );
}
