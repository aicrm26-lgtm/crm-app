"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();

  const user = {
    email,
    role: "admin",
  };

  auth.login(user);

  router.push("/");
};

  return (
    <div className="w-full max-w-md bg-[#020617] p-8 rounded-2xl border border-blue-900 neon-glow">
      <h1 className="text-2xl font-bold text-center mb-6 text-blue-400">
        Lion Heart Capital
      </h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm font-medium">Correo</label>
          <input
            type="email"
            className="w-full mt-1 p-2 rounded-lg input-neon"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="text-sm font-medium">Contraseña</label>
          <input
            type="password"
            className="w-full mt-1 p-2 rounded-lg input-neon"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className="w-full py-2 rounded-lg btn-neon"
        >
          Entrar
        </button>
      </form>
    </div>
  );
}