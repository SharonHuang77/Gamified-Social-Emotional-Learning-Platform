import {useEffect, useState} from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export type CurrentUser = {
  userID: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  studentID?: string;
  grade?: string;
  school?: string;
  starsNumber?: number;
} | null;

export default function useCurrentUser() {
  const [currentUser, setCurrentUser] = useState<CurrentUser>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/user_info`, {
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          setCurrentUser(data.user || null);
        }
      } catch (error) {
        // keep null on error
        console.error("Error fetching user:", error);
        setCurrentUser(null);
      }
    };

    fetchUser();
  }, []);

  const studentInfo = {
    studentName:
      currentUser?.firstName && currentUser?.lastName
        ? `${currentUser.firstName} ${currentUser.lastName}`
        : currentUser?.firstName || "Sample Student",
    studentId: currentUser?.studentID || currentUser?.userID || "student001",
  };

  return {currentUser, studentInfo} as const;
}
