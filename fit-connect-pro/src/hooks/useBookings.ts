import { useState, useEffect } from "react";

export interface Booking {
  id: string;
  trainerId: string;
  trainerName: string;
  trainerPhoto: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  fitnessGoal: string;
  slotId: string;
  date: string;
  time: string;
  meetingLink: string;
  status: "upcoming" | "completed" | "cancelled";
  createdAt: string;
}

const STORAGE_KEY = "trainer-bookings";

export function useBookings() {
  const [bookings, setBookings] = useState<Booking[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  }, [bookings]);

  const addBooking = (booking: Omit<Booking, "id" | "meetingLink" | "status" | "createdAt">) => {
    const newBooking: Booking = {
      ...booking,
      id: crypto.randomUUID(),
      meetingLink: `https://meet.google.com/${crypto.randomUUID().slice(0, 12)}`,
      status: "upcoming",
      createdAt: new Date().toISOString(),
    };
    setBookings((prev) => [...prev, newBooking]);
    return newBooking;
  };

  const cancelBooking = (id: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: "cancelled" as const } : b))
    );
  };

  return { bookings, addBooking, cancelBooking };
}
