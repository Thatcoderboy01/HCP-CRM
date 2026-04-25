import { useEffect, useMemo, useRef, useState } from "react";

import { useAppDispatch, useAppSelector } from "../app/hooks";
import {
  addMessage,
  logChatInteraction,
  parseChat,
  removeMessage,
  setInput,
  setLastUserText,
  upsertMessage
} from "../features/chat/chatSlice";
import LoadingSpinner from "./LoadingSpinner";
import PreviewCard from "./PreviewCard";

export default function ChatAssistant({ sentiment }) {
  const dispatch = useAppDispatch();
  const { messages, input, preview, status, error, lastUserText } = useAppSelector(
    (state) => state.chat
  );
  const [listening, setListening] = useState(false);
  const lastPreviewRef = useRef(null);
  const recognitionRef = useRef(null);
  const previewMessageId = useRef("assistant-preview");

  const speechSupported = useMemo(() => {
    return "webkitSpeechRecognition" in window || "SpeechRecognition" in window;
  }, []);

  useEffect(() => {
    if (!speechSupported || recognitionRef.current) {
      return;
    }
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      return;
    }

    const recognition = new Recognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      dispatch(setInput(transcript));
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
  }, [dispatch, speechSupported]);

  useEffect(() => {
    if (!preview) {
      return;
    }
    const previewKey = `${preview.summary}-${preview.follow_up}`;
    if (lastPreviewRef.current !== previewKey) {
      lastPreviewRef.current = previewKey;
      dispatch(
        upsertMessage({
          id: previewMessageId.current,
          role: "assistant",
          content: "Preview ready. Review the extracted details before logging."
        })
      );
    }
  }, [dispatch, preview]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) {
      return;
    }
    dispatch(removeMessage(previewMessageId.current));
    dispatch(
      addMessage({
        id: `user-${Date.now()}`,
        role: "user",
        content: trimmed
      })
    );
    dispatch(parseChat(trimmed));
    dispatch(setLastUserText(trimmed));
    dispatch(setInput(""));
  };

  const handleLog = () => {
    if (!lastUserText) {
      return;
    }
    dispatch(logChatInteraction(lastUserText));
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      return;
    }
    if (listening) {
      recognitionRef.current.stop();
      return;
    }
    setListening(true);
    recognitionRef.current.start();
  };

  return (
    <div className="chat">
      <div className="chat-header">
        <div>
          <h2>AI Chat Assistant</h2>
          <p>Describe the interaction naturally and let AI structure it.</p>
        </div>
        {speechSupported && (
          <button
            type="button"
            className={`ghost ${listening ? "active" : ""}`}
            onClick={toggleListening}
          >
            {listening ? "Listening..." : "Voice Input"}
          </button>
        )}
      </div>

      <div className="chat-window">
        {messages.length === 0 ? (
          <div className="chat-empty">
            Start with: "Met Dr. Jones, discussed CardioPlus, interested in samples"
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`chat-bubble ${message.role === "user" ? "user" : "assistant"}`}
            >
              {message.content}
            </div>
          ))
        )}
      </div>

      <div className="chat-input">
        <input
          type="text"
          value={input}
          placeholder="Log interaction in one sentence..."
          onChange={(event) => dispatch(setInput(event.target.value))}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              handleSend();
            }
          }}
        />
        <button className="primary" type="button" onClick={handleSend}>
          {status === "loading" ? <LoadingSpinner /> : "Parse"}
        </button>
      </div>

      {error && <div className="banner error">{error}</div>}

      {preview && (
        <PreviewCard
          preview={preview}
          sentiment={sentiment}
          loading={status === "loading"}
          onLog={handleLog}
          disabled={!lastUserText}
        />
      )}
    </div>
  );
}
