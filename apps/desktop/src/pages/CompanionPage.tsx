import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useAppContext } from "../context/AppContext";
import { usePsychology } from "../hooks/usePsychology";

const CANNED_RESPONSES = [
	"Entiendo cómo te sientes. ¿Quieres hablar más sobre lo que te preocupa?",
	"Gracias por compartir eso conmigo. A veces solo necesitamos que alguien nos escuche.",
	"¿Has probado hacer una pausa corta? A veces 5 minutos de respiración ayudan mucho.",
	"Recuerda que no estás solo en esto. Estoy aquí para acompañarte.",
	"¿Te gustaría hacer un ejercicio de respiración guiada de 3 minutos?",
];

export function CompanionPage() {
	const { user } = useAppContext();
	// Sidecar clínico opcional (#330): si está caído, search devuelve null y
	// el chat degrada a las respuestas locales sin romperse.
	const { search: psychologySearch } = usePsychology();
	const [messages, setMessages] = useState<
		Array<{ role: "user" | "assistant"; content: string; timestamp: Date }>
	>([]);
	const [input, setInput] = useState("");
	const [loading, setLoading] = useState(false);
	const messagesEndRef = useRef<HTMLDivElement>(null);

	// biome-ignore lint/correctness/useExhaustiveDependencies: re-scroll on every new message
	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messages]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!input.trim() || loading) return;

		const userMessage = input.trim();
		setMessages((prev) => [
			...prev,
			{ role: "user", content: userMessage, timestamp: new Date() },
		]);
		setInput("");
		setLoading(true);

		const sidecarResult = await psychologySearch(userMessage, 1);
		const sidecarContent = sidecarResult?.result.trim();
		const content = sidecarContent
			? `Encontré contenido clínico relacionado (${sidecarContent}). ¿Quieres que lo exploremos juntos?`
			: (CANNED_RESPONSES[
					Math.floor(Math.random() * CANNED_RESPONSES.length)
				] ?? "Entendido.");

		setTimeout(
			() => {
				setMessages((prev) => [
					...prev,
					{ role: "assistant", content, timestamp: new Date() },
				]);
				setLoading(false);
			},
			sidecarResult ? 300 : 1000,
		);
	};

	const handleQuickReply = (text: string) => {
		setInput(text);
		handleSubmit({ preventDefault: () => {} } as React.FormEvent);
	};

	const formatTime = (date: Date) => {
		return date.toLocaleTimeString("es-ES", {
			hour: "2-digit",
			minute: "2-digit",
		});
	};

	if (!user) return <div className="loading-screen">Cargando...</div>;

	return (
		<div className="page">
			<header className="topbar">
				<h1 className="page-title">Acompañamiento</h1>
				<div className="topbar-actions">
					<div className="companion-status">
						<span className="status-dot online" aria-hidden="true" />
						<span>Gentle en línea</span>
					</div>
				</div>
			</header>

			<main className="main">
				<div className="companion-page">
					<div className="chat-container">
						<div className="chat-header">
							<div className="companion-avatar" aria-hidden="true">
								🤖
							</div>
							<div className="companion-info">
								<h2>Gentle</h2>
								<span className="status online">En línea</span>
							</div>
						</div>
						<div className="chat-messages" role="log" aria-live="polite">
							{messages.length === 0 && (
								<div className="welcome-message">
									<div className="welcome-avatar" aria-hidden="true">
										🤖
									</div>
									<h3>¡Hola! Soy Gentle</h3>
									<p>Estoy aquí para acompañarte. ¿Cómo te sientes hoy?</p>
									<div className="quick-replies">
										<button
											type="button"
											className="quick-reply"
											onClick={() => handleQuickReply("Me siento bien")}
										>
											😊 Me siento bien
										</button>
										<button
											type="button"
											className="quick-reply"
											onClick={() => handleQuickReply("Estoy estresado")}
										>
											😰 Estoy estresado
										</button>
										<button
											type="button"
											className="quick-reply"
											onClick={() => handleQuickReply("Necesito una pausa")}
										>
											☕ Necesito una pausa
										</button>
										<button
											type="button"
											className="quick-reply"
											onClick={() => handleQuickReply("Quiero hablar")}
										>
											💬 Quiero hablar
										</button>
									</div>
								</div>
							)}
							{messages.map((msg, i) => (
								<div
									key={msg.timestamp.toISOString()}
									className={`message ${msg.role}`}
								>
									<div className="message-avatar" aria-hidden="true">
										{msg.role === "user" ? "👤" : "🤖"}
									</div>
									<div className="message-content">
										<p>{msg.content}</p>
										<time>{formatTime(msg.timestamp)}</time>
									</div>
								</div>
							))}
							<div ref={messagesEndRef} />
						</div>
						{loading && (
							<div className="typing-indicator">
								<span>Gentle está escribiendo</span>
								<div className="typing-dots">
									<span>.</span>
									<span>.</span>
									<span>.</span>
								</div>
							</div>
						)}
					</div>
					<form onSubmit={handleSubmit} className="chat-input-form">
						<input
							type="text"
							value={input}
							onChange={(e) => setInput(e.target.value)}
							placeholder="Escribe tu mensaje..."
							disabled={loading}
							aria-label="Tu mensaje"
						/>
						<button
							type="submit"
							disabled={!input.trim() || loading}
							aria-label="Enviar mensaje"
						>
							<svg
								width="20"
								height="20"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
							>
								<title>Enviar mensaje</title>
								<line x1="22" y1="2" x2="11" y2="13" />
								<polygon points="22 2 15 22 11 13 2 9 22 2" />
							</svg>
						</button>
					</form>
				</div>
			</main>
		</div>
	);
}
