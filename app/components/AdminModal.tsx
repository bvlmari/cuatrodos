"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type AdminModalProps = {
  onClose: () => void;
};

export default function AdminModal({ onClose }: AdminModalProps){
    const [input, setInput] = useState("");
    const [error, setError] = useState("");
    const router = useRouter();

    const handleLogin = async () => {
        const res = await fetch("api/auth", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ password: input }),
        });
        const data = await res.json();
        console.log("Login response:", data);
        if (data.success) {
            // Login successful, close modal
            onClose();
            router.push("/admin");
        } else {
            setError("Tu no eres cuatrodos");
        }
    };

    return (              
        <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-black dark:border-white-500 dark:border-1 p-8 rounded shadow-lg max-w-sm w-full">
                <div className="flex justify-between">
                    <h2 className="text-xl mb-4">Tu eres cuatrodos?</h2>
                    <svg xmlns="http://www.w3.org/2000/svg" onClick={onClose} className="h-6 w-6 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </div>
                <input
                    type="password"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") handleLogin();
                    }}
                    className="border border-gray-300 rounded px-4 py-2 mb-4 w-full text-xs focus:outline-none"
                />
                <button
                    onClick={handleLogin}
                    className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-900 w-full"
                >
                    Dejame entrar
                </button>
                <p className="text-red-500 mt-2">{error}</p>
            </div>
        </div>
    );
}