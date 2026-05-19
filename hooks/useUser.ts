"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export const useUser = () => {
  const [user, setUser] = useState<any>(null);
  const [perfil, setPerfil] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getSession();

      const session = data.session;

      if (session?.user) {
        setUser(session.user);

        const { data: perfil } = await supabase
          .from("usuarios")
          .select("*")
          .eq("auth_id", session.user.id)
          .maybeSingle();

        setPerfil(perfil);
      }

      setLoading(false);
    };

    init();

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        const authUser = session?.user ?? null;

        setUser(authUser);

        if (authUser) {
          const { data: perfil } = await supabase
            .from("usuarios")
            .select("*")
            .eq("auth_id", authUser.id)
            .maybeSingle();

          setPerfil(perfil);
        } else {
          setPerfil(null);
        }
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  return { user, perfil, loading };
};