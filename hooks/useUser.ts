"use client";

import { useEffect, useState } from "react";
import { getCurrentUser } from "@/lib/auth";

export const useUser = () => {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    getCurrentUser().then(setUser);
  }, []);

  return user;
};