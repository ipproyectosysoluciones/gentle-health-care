import type React from "react";
import { useEffect, useRef, useState } from "react";

interface Message {
	id: string;
	text: string;
	isUser: boolean;
	timestamp: Date;
}

const QUICK_ACTIONS: { label: string; command: string }[] = [
	{ label: "🧘 Respiración 2'", command: "breathing" },
	{ label: "⏸️ Pausa 5'", command: "pause" },
	{ label: "📝 Check-in", command: "checkin" },
	{ label: "💪 Ejercicio impostor", command: "impostor" },
	{ label: "🔥 Evaluar burnout", command: "burnout" },
];

const RESPONSES: string[] = [
	"Entiendo. ¿Quieres que exploremos eso juntos?",
	"Eso suena desafiante. ¿Has probado hacer una pausa corta?",
	"Gracias por compartirlo. ¿Te ayudo a priorizar tus tareas?",
	"A veces ponerlo en palabras ya ayuda. ¿Qué necesitas ahora?",
];

export function CompanionChat() {
	const [messages, setMessages] = useState<Message[]>([
		{
			id: "1",
			text: "¡Hola! ¿Cómo va tu día? ¿Hay algo en lo que te pueda ayudar?",
			isUser: false,
			timestamp: new Date(),
		},
	]);
	const [inputValue, setInputValue] = useState("");
	const [isListening, setIsListening] = useState(false);
	const [isSpeaking, setIsSpeaking] = useState(false);
	const messagesEndRef = useRef<HTMLDivElement>(null);
	const waveformRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	}, []);

	const addMessage = (text: string, isUser: boolean) => {
		const newMessage: Message = {
			id: Date.now().toString(),
			text,
			isUser,
			timestamp: new Date(),
		};
		setMessages((prev) => [...prev, newMessage]);
	};

	const handleSend = () => {
		if (!inputValue.trim()) return;
		addMessage(inputValue, true);
		const userText = inputValue;
		setInputValue("");

		setTimeout(() => {
			const response = RESPONSES[
				Math.floor(Math.random() * RESPONSES.length)
			] as string;
			addMessage(response, false);
		}, 1000);
	};

	const handleQuickAction = (command: string) => {
		addMessage(command, true);
		setTimeout(() => {
			const response = RESPONSES[
				Math.floor(Math.random() * RESPONSES.length)
			] as string;
			addMessage(response, false);
		}, 1000);
	};

	const toggleListening = () => {
		setIsListening(!isListening);
	};

	const toggleSpeaking = () => {
		setIsSpeaking(!isSpeaking);
	};

	return (
		<div className="chat-container">
			<div className="chat-header">
				<div className="chat-avatar" aria-hidden="true">
					🤖
				</div>
				<div className="chat-info">
					<div className="chat-name">Gentle</div>
					<div className="chat-status">● En línea</div>
				</div>
				<button
					className="voice-btn"
					type="button"
					aria-label="Iniciar conversación por voz"
					title="Hablar con Gentle"
					onClick={toggleListening}
				>
					<svg
						width="20"
						height="20"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
						aria-hidden="true"
					>
						<title>Voice</title>
						<path d="M12 1a3 3 0 0 0-3 3v3a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
						<path d="M19 10v2a7 7 0 0 1-14 0v-2" />
						<line x1="12" y1="19" x2="12" y2="22" />
						<line x1="8" y1="23" x2="16" y2="23" />
					</svg>
				</button>
			</div>

			<div
				className="chat-messages"
				role="log"
				aria-label="Conversación"
				aria-live="polite"
				ref={messagesEndRef}
			>
				{messages.map((message) => (
					<div
						key={message.id}
						className={`message ${message.isUser ? "user" : "assistant"}`}
					>
						<div className="message-avatar" aria-hidden="true">
							{message.isUser ? "👤" : "🤖"}
						</div>
						<div className="message-content">
							<div className="message-text">{message.text}</div>
							<div className="message-time">
								{message.timestamp.toLocaleTimeString([], {
									hour: "2-digit",
									minute: "2-digit",
								})}
							</div>
						</div>
					</div>
				))}
			</div>

			<fieldset className="chat-quick-actions" aria-label="Acciones rápidas">
				{QUICK_ACTIONS.map((action) => (
					<button
						key={action.command}
						className="quick-action-btn"
						type="button"
						onClick={() => handleQuickAction(action.command)}
					>
						{action.label}
					</button>
				))}
			</fieldset>

			<div className="chat-input-area">
				<input
					type="text"
					className="chat-input"
					placeholder="Escribe un mensaje..."
					aria-label="Mensaje"
					id="chat-input"
					value={inputValue}
					onChange={(e) => setInputValue((e.target as HTMLInputElement).value)}
					onKeyDown={(e) => {
						if (e.key === "Enter") handleSend();
					}}
				/>
				<button
					className="send-btn"
					type="button"
					aria-label="Enviar mensaje"
					id="send-btn"
					onClick={handleSend}
				>
					<svg
						width="20"
						height="20"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2"
						aria-hidden="true"
					>
						<title>Send</title>
						<line x1="22" y1="2" x2="11" y2="13" />
						<polygon points="22 2 15 22 11 13 2 9 22 2" />
					</svg>
				</button>
			</div>

			{isListening && (
				<output className="voice-indicator" aria-label="Escuchando">
					<div className="voice-waveform" ref={waveformRef} />
					<span>Escuchando...</span>
				</output>
			)}

			{isSpeaking && (
				<output className="voice-indicator speaking" aria-label="Hablando">
					<span>Gentle está hablando...</span>
				</output>
			)}
		</div>
	);
}
