import { useState, useEffect } from "react";
import { Card } from "../common";
import { Sun, Moon, Sunrise, Calendar } from "lucide-react";

export default function WelcomeCard({ user }) {
  const [quote, setQuote] = useState("");

  // Frases motivacionales para startups/productividad
  const quotes = [
    "La mejor forma de predecir el futuro es creándolo.",
    "El éxito es la suma de pequeños esfuerzos repetidos día tras día.",
    "No cuentes los días, haz que los días cuenten.",
    "La disciplina es el puente entre metas y logros.",
    "Tu único límite es tu mente.",
    "Hazlo con pasión o no lo hagas.",
    "La excelencia no es un acto, es un hábito.",
    "Céntrate en ser productivo, no en estar ocupado.",
  ];

  useEffect(() => {
    // Seleccionar frase aleatoria al montar
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    setQuote(randomQuote);
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12)
      return {
        text: "Buenos días",
        icon: <Sunrise size={24} color="#F59E0B" />,
      };
    if (hour < 19)
      return { text: "Buenas tardes", icon: <Sun size={24} color="#F59E0B" /> };
    return { text: "Buenas noches", icon: <Moon size={24} color="#6366F1" /> };
  };

  const formatDate = () => {
    return new Date().toLocaleDateString("es-ES", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const greeting = getGreeting();
  const userName =
    user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Usuario";

  return (
    <Card
      className="welcome-card"
      style={{
        background: "linear-gradient(135deg, #FFFFFF 0%, #F9FAFB 100%)",
        borderLeft: "4px solid #10B981",
        height: "100%", /* Fill height */
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
          <div
            style={{
              background: "#ECFDF5",
              padding: "12px",
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {greeting.icon}
          </div>
          <div>
            <h2
              style={{
                margin: "0 0 4px 0",
                fontSize: "20px",
                fontWeight: "700",
                color: "#111827",
              }}
            >
              {greeting.text}, {userName}
            </h2>
            <p style={{ margin: 0, color: "#6B7280", fontSize: "14px" }}>
              {quote}
            </p>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "#F3F4F6",
            padding: "8px 16px",
            borderRadius: "20px",
            color: "#4B5563",
            fontSize: "13px",
            fontWeight: "600",
          }}
        >
          <Calendar size={16} />
          <span style={{ textTransform: "capitalize" }}>{formatDate()}</span>
        </div>
      </div>
    </Card>
  );
}
