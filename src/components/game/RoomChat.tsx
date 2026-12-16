import { useEffect, useRef, useState, type FormEvent } from "react";
import clsx from "clsx";
import { motion } from "framer-motion";
import { ChatScope, RoomStatus, type Player } from "@/types/game";
import { useAppDispatch, useAppSelector } from "@/store";
import { addChatMessage } from "@/store/slices/gameSlice";
import {
  sendChatMessageSocket,
  socket,
  submitFinalGuessSocket,
} from "@/utils/socket";
import { createId } from "@/utils/id";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

type RoomChatProps = {
  roomCode: string;
  roomStatus: RoomStatus;
  currentPlayer?: Player;
  compact?: boolean;
};

export default function RoomChat({
  roomCode,
  roomStatus,
  currentPlayer,
  compact = false,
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
  const [chatScope, setChatScope] = useState<ChatScope>(ChatScope.TEAM);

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

    const effectiveScope: ChatScope = isTeamScoped ? chatScope : ChatScope.ROOM;

    // Optimistic local append (deduped if server echoes back with same id)
    dispatch(
      addChatMessage({
        id: msgId,
        kind: "chat",
        playerId: numId,
        senderName: currentPlayer.name,
        text: trimmed,
        scope: effectiveScope,
        sentAt: Date.now(),
      }),
    );

    sendChatMessageSocket(roomCode, {
      id: msgId,
      player_id: numId,
      name: currentPlayer.name,
      text: trimmed,
      scope: effectiveScope,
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
    <Card
      variant="elevated"
      className={clsx(
        "flex flex-col",
        compact ? "gap-2.5 p-3.5 sm:p-4" : "gap-3 p-4 sm:p-5",
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-title text-[18px] font-bold text-light-primary sm:text-[20px]">
          The conversation
        </h2>
        <div className="flex items-center gap-1.5">
          {isTeamScoped ? (
            <div
              role="group"
              aria-label="Chat audience"
              className="inline-flex rounded-full border-2 border-warm-brown-light bg-light-surface-container p-0.5 text-[11px] font-bold"
            >
              <button
                type="button"
                onClick={() => setChatScope(ChatScope.TEAM)}
                className={clsx(
                  "rounded-full px-2.5 py-0.5 transition",
                  chatScope === ChatScope.TEAM
                    ? "bg-accent text-on-accent shadow-xs"
                    : "text-light-on-surface-variant hover:text-light-on-surface",
                )}
              >
                Team
              </button>
              <button
                type="button"
                onClick={() => setChatScope(ChatScope.ROOM)}
                className={clsx(
                  "rounded-full px-2.5 py-0.5 transition",
                  chatScope === ChatScope.ROOM
                    ? "bg-light-secondary text-light-on-secondary shadow-xs"
                    : "text-light-on-surface-variant hover:text-light-on-surface",
                )}
              >
                All
              </button>
            </div>
          ) : (
            <span className="rounded-full border border-light-secondary/30 bg-light-secondary-container px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.5px] text-light-on-secondary-container">
              Everyone
            </span>
          )}

          {canSubmitGuess && (
            <span className="rounded-full border border-success/30 bg-success-container px-2.5 py-0.5 text-[11px] font-bold text-on-success-container">
              Guessing Open
            </span>
          )}
        </div>
      </header>

      <div
        className={clsx(
          "flex flex-col gap-2 overflow-y-auto rounded-[18px] border-2 border-light-outline-variant/70 bg-light-surface-container-low p-3",
          compact
            ? "max-h-[min(34vh,260px)] min-h-[140px] sm:max-h-[min(42vh,300px)] sm:min-h-[160px]"
            : "max-h-72 min-h-[160px]",
        )}
      >
        {messages.length === 0 ? (
          <p className="my-auto text-center text-[14px] font-medium text-light-on-surface-variant">
            Lobby events and chat messages will appear here.
          </p>
        ) : (
          messages.map((msg) => {
            if (msg.kind === "system") {
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className="self-center rounded-full border border-warm-brown-light/60 bg-light-surface-container px-3 py-1 text-center text-[12px] font-medium text-light-on-surface-variant"
                >
                  {msg.text}
                </motion.div>
              );
            }

            const isMe =
              currentPlayer && String(msg.playerId) === currentPlayer.id;

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.18 }}
                className={clsx(
                  "max-w-[90%] rounded-[14px] border-2 px-3 py-2 text-[13px] leading-[18px]",
                  isMe
                    ? "self-end border-light-primary bg-light-primary-container text-light-on-primary shadow-[0_2px_0_0_#002717]"
                    : "self-start border-warm-brown-light bg-light-surface-bright text-light-on-surface shadow-[0_2px_0_0_#D6C5B3]",
                )}
              >
                <div className="mb-0.5 flex items-center gap-1.5 font-bold">
                  <span
                    className={
                      isMe ? "text-light-on-primary-container" : "text-light-primary"
                    }
                  >
                    {isMe ? "You" : msg.senderName}
                  </span>
                  {msg.scope && (
                    <span
                      className={clsx(
                        "rounded-full px-1.5 py-0.2 text-[10px] font-bold uppercase",
                        msg.scope === ChatScope.TEAM
                          ? "bg-accent text-on-accent"
                          : isMe
                            ? "bg-light-secondary text-light-on-secondary"
                            : "bg-light-secondary-container text-light-on-secondary-container",
                      )}
                    >
                      {msg.scope === ChatScope.TEAM ? "Team" : "All"}
                    </span>
                  )}
                </div>
                <p className="break-words font-medium">{msg.text}</p>
              </motion.div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSendChat} className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={text}
          maxLength={300}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            canSubmitGuess
              ? "Chat or type your final guess…"
              : isTeamScoped && chatScope === ChatScope.TEAM
                ? "Message your team…"
                : "Say something to everyone..."
          }
          className="min-w-0 flex-1 rounded-full border-2 border-warm-brown-light bg-light-surface-bright px-3.5 py-2 text-[14px] font-medium text-light-on-surface outline-none placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-secondary-container"
        />
        <Button
          type="submit"
          variant="secondary"
          pill
          size="sm"
          disabled={!text.trim() || !currentPlayer}
          className="px-4 py-2 shadow-[0_2px_0_0_#002717]"
        >
          Send
        </Button>

        {canSubmitGuess && (
          <Button
            type="button"
            variant="primary"
            block
            size="md"
            disabled={!text.trim() || submittingGuess}
            onClick={handleSubmitFinalGuess}
            className="mt-1 py-2.5"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              lock
            </span>
            <span>{submittingGuess ? "Submitting…" : "Submit as Final Guess"}</span>
          </Button>
        )}
      </form>

      {feedback && (
        <p className="text-[12px] font-bold text-success">{feedback}</p>
      )}
    </Card>
  );
}
