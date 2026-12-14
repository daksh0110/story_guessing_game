import { useEffect, useRef, useState, type FormEvent } from "react";
import clsx from "clsx";
import { ChatScope, RoomStatus, type Player } from "@/types/game";
import { useAppDispatch, useAppSelector } from "@/store";
import { addChatMessage } from "@/store/slices/gameSlice";
import {
  sendChatMessageSocket,
  socket,
  submitFinalGuessSocket,
} from "@/utils/socket";
import { createId } from "@/utils/id";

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
    <article
      className={clsx(
        "flex flex-col rounded-[28px] border border-[#C1C8C2]/60 bg-white shadow-sm",
        compact ? "gap-2.5 p-4" : "gap-3 p-5",
      )}
    >
      <header className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-[#012D1D]">The conversation</h2>
        <div className="flex items-center gap-1.5">
          {isTeamScoped ? (
            <div
              role="group"
              aria-label="Chat audience"
              className="inline-flex rounded-full border border-[#C1C8C2]/50 bg-[#F7F3EB] p-0.5 text-[11px] font-semibold"
            >
              <button
                type="button"
                onClick={() => setChatScope(ChatScope.TEAM)}
                className={clsx(
                  "rounded-full px-2.5 py-0.5 transition",
                  chatScope === ChatScope.TEAM
                    ? "bg-[#F4A261] text-[#012D1D] shadow-xs"
                    : "text-[#414844] hover:text-[#012D1D]",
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
                    ? "bg-[#006C48] text-white shadow-xs"
                    : "text-[#414844] hover:text-[#012D1D]",
                )}
              >
                All
              </button>
            </div>
          ) : (
            <span className="rounded-full bg-[#D8F3DC] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#006C48]">
              Everyone
            </span>
          )}

          {canSubmitGuess && (
            <span className="rounded-full bg-[#D8F3DC] px-2.5 py-0.5 text-[11px] font-bold text-[#006C48]">
              Guessing Open
            </span>
          )}
        </div>
      </header>

      <div
        className={clsx(
          "flex flex-col gap-2 overflow-y-auto rounded-[20px] bg-[#F7F3EB] p-3",
          compact
            ? "max-h-[min(45vh,360px)] min-h-[200px] sm:max-h-[min(60vh,520px)] sm:min-h-[280px]"
            : "max-h-72 min-h-[180px]",
        )}
      >
        {messages.length === 0 ? (
          <p className="my-auto text-center text-xs text-[#414844]">
            Lobby events and chat messages will appear here.
          </p>
        ) : (
          messages.map((msg) => {
            if (msg.kind === "system") {
              return (
                <div
                  key={msg.id}
                  className="self-center rounded-full bg-[#F1EDE6] px-3 py-1 text-center text-xs text-[#414844]"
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
                  "motion-message max-w-[90%] rounded-2xl px-3 py-2 text-xs leading-[18px]",
                  isMe
                    ? "self-end bg-[#012D1D] text-white"
                    : "self-start border border-[#C1C8C2]/40 bg-white text-[#1C1C17]",
                )}
              >
                <div className="mb-0.5 flex items-center gap-1.5 font-semibold">
                  <span className={isMe ? "text-[#86AF99]" : "text-[#012D1D]"}>
                    {isMe ? "You" : msg.senderName}
                  </span>
                  {msg.scope && (
                    <span
                      className={clsx(
                        "rounded-full px-1.5 py-0.2 text-[10px] font-bold uppercase",
                        msg.scope === ChatScope.TEAM
                          ? "bg-[#FFF1D6] text-[#4F0E00]"
                          : isMe
                            ? "bg-[#1B4332] text-[#D8F3DC]"
                            : "bg-[#D8F3DC] text-[#006C48]",
                      )}
                    >
                      {msg.scope === ChatScope.TEAM ? "Team" : "All"}
                    </span>
                  )}
                </div>
                <p className="break-words">{msg.text}</p>
              </div>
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
          className="min-w-0 flex-1 rounded-full border border-[#C1C8C2] bg-[#F7F3EB] px-3.5 py-2 text-sm text-[#1C1C17] outline-none placeholder:text-[#717973] focus:border-[#012D1D] focus:bg-white focus:ring-2 focus:ring-[#012D1D]/20"
        />
        <button
          type="submit"
          disabled={!text.trim() || !currentPlayer}
          className="rounded-full bg-[#012D1D] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45"
        >
          Send
        </button>

        {canSubmitGuess && (
          <button
            type="button"
            disabled={!text.trim() || submittingGuess}
            onClick={handleSubmitFinalGuess}
            className="w-full rounded-full bg-[#C23E2D] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {submittingGuess ? "Submitting…" : "Submit as Final Guess"}
          </button>
        )}
      </form>

      {feedback && (
        <p className="text-xs font-semibold text-[#006C48]">{feedback}</p>
      )}
    </article>
  );
}
